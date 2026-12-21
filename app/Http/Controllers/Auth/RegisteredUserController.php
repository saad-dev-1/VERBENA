<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\Client;
use App\Models\Invoice;
use App\Models\Referral;
use App\Models\Subscription;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    /**
     * Display the registration view.
     */
    public function create(Request $request): Response|RedirectResponse
    {
        if (! config('verbena.registration_enabled', true)) {
            return $this->closed();
        }

        return Inertia::render('Auth/Register', [
            'ref' => $request->query('ref'),
            'invitation' => $request->query('invitation'),
        ]);
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        if (! config('verbena.registration_enabled', true)) {
            return $this->closed();
        }

        $request->validate([
            'name' => 'required|string|max:255',
            // The sample accounts' domain is reserved.
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'not_regex:/verbena\.demo$/i', 'unique:'.User::class],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            'ref' => 'nullable|string|max:16',
            'invitation' => 'nullable|string|max:128',
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'notification_preferences' => User::DEFAULT_NOTIFICATIONS,
        ]);

        // Auto-create Client
        $client = Client::create([
            'user_id' => $user->id,
            'company_name' => $request->name . "'s Company",
            'brand_tone' => 'Professional',
            'status' => 'active',
        ]);

        // Auto-create Subscription (Starter)
        Subscription::create([
            'client_id' => $client->id,
            'plan' => 'starter',
            'price' => (int) config('verbena.plans.starter.price'),
            'status' => 'active',
            'starts_at' => now(),
            'renews_at' => now()->addMonth(),
        ]);

        // Auto-create first Invoice
        Invoice::create([
            'client_id' => $client->id,
            'invoice_number' => Invoice::newNumber($client->id),
            'amount' => (int) config('verbena.plans.starter.price'),
            'status' => 'unpaid',
            'issued_at' => now(),
        ]);

        // Ensure this new client gets their own referral code too
        $client->ensureReferralCode();

        // Handle referral code — via form field or query string
        $refCode = $request->input('ref') ?? $request->query('ref');

        if ($refCode) {
            $referrer = Client::where('referral_code', strtoupper($refCode))->first();

            if ($referrer && $referrer->id !== $client->id) {
                Referral::create([
                    'referrer_client_id' => $referrer->id,
                    'referred_client_id' => $client->id,
                    'referred_email' => $user->email,
                    'code' => strtoupper($refCode),
                    'commission_rate' => 20.00,
                    'commission_months' => 3,
                    'status' => 'pending',
                ]);
            }
        }

        event(new Registered($user));

        Auth::login($user);

        // Pending invitation token — redirect to accept
        if ($token = session('pending_invitation_token')) {
            session()->forget('pending_invitation_token');
            return redirect()->to('/team/accept/' . $token);
        }

        // Direct invitation param — redirect to accept
        if ($invitation = $request->input('invitation')) {
            return redirect()->to('/team/accept/' . $invitation);
        }

        return redirect()->route('dashboard');
    }

    /** The live demo has sign-up turned off; point visitors at the demo accounts. */
    private function closed(): RedirectResponse
    {
        return redirect()->route('login')->with('error', 'Sign-ups are closed on the live demo. Use one of the demo accounts below.');
    }
}
