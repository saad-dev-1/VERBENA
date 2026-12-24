<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\Client;
use App\Models\ClientUser;
use App\Models\Invoice;
use App\Models\Referral;
use App\Models\Subscription;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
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
        $invitation = ClientUser::openInvitation($request->query('invitation') ?? session('pending_invitation_token'));

        // Closed sign-up still lets an invited person join their team.
        if (! $invitation && ! config('verbena.registration_enabled', true)) {
            return $this->closed();
        }

        return Inertia::render('Auth/Register', [
            'ref' => $invitation ? null : $request->query('ref'),
            'invitation' => $invitation?->invitation_token,
            'invitedEmail' => $invitation?->email,
            'invitedCompany' => $invitation?->client?->company_name,
        ]);
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $invitation = ClientUser::openInvitation($request->input('invitation') ?: session('pending_invitation_token'));

        if (! $invitation && ! config('verbena.registration_enabled', true)) {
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

        if ($invitation) {
            return $this->joinTeam($request, $invitation);
        }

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

        // Starter, free for the trial. The first paid month starts when it ends.
        $trialEnds = now()->addDays((int) config('verbena.trial_days', 30));
        Subscription::create([
            'client_id' => $client->id,
            'plan' => 'starter',
            'price' => (int) config('verbena.plans.starter.price'),
            'status' => 'active',
            'starts_at' => now(),
            'renews_at' => $trialEnds,
            'trial_ends_at' => $trialEnds,
        ]);

        // The first month's invoice, ready to pay any time during the trial. It is
        // numbered like a renewal on the trial's last day, so subscriptions:renew
        // sees it is already billed and does not raise a second one.
        Invoice::create([
            'client_id' => $client->id,
            'invoice_number' => 'INV-'.$trialEnds->format('Ymd').'-'.str_pad((string) $client->id, 3, '0', STR_PAD_LEFT),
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

        return redirect()->route('dashboard');
    }

    /**
     * An invited person gets an account on their team's company instead of
     * a company (and an invoice) of their own. The invitation reached them
     * by email, so the address is already proven.
     */
    private function joinTeam(Request $request, ClientUser $invitation): RedirectResponse
    {
        if (strtolower($request->email) !== strtolower($invitation->email)) {
            throw ValidationException::withMessages([
                'email' => 'This invitation is for '.$invitation->email.'. Sign up with that address.',
            ]);
        }

        $user = DB::transaction(function () use ($request, $invitation) {
            $user = new User([
                'name' => $request->name,
                'email' => $request->email,
                'password' => Hash::make($request->password),
                'notification_preferences' => User::DEFAULT_NOTIFICATIONS,
            ]);
            $user->email_verified_at = now();
            $user->save();

            $invitation->update([
                'user_id' => $user->id,
                'status' => 'active',
                'accepted_at' => now(),
                'invitation_token' => null,
            ]);

            return $user;
        });

        session()->forget('pending_invitation_token');
        event(new Registered($user));
        Auth::login($user);
        $request->session()->regenerate();

        return redirect()->route('dashboard')->with('success', 'Welcome to '.$invitation->client->company_name.'!');
    }

    /** The live demo has sign-up turned off; point visitors at the demo accounts. */
    private function closed(): RedirectResponse
    {
        return redirect()->route('login')->with('error', 'Sign-ups are closed on the live demo. Use one of the demo accounts below.');
    }
}
