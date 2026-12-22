<?php

namespace App\Http\Controllers;

use App\Models\Client;
use App\Models\User;
use App\Support\PrivateFiles;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

class SettingsController extends Controller
{
    public function index()
    {
        /** @var User $user */
        $user = Auth::user();

        return Inertia::render('Settings', [
            'client' => $user->client(),
            'notificationPreferences' => $user->allNotificationPreferences(),
        ]);
    }

    public function updateProfile(Request $request)
    {
        /** @var User $user */
        $user = Auth::user();
        $client = $user->client();

        $request->merge(['email' => strtolower(trim((string) $request->input('email')))]);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:users,email,'.$user->id,
            // The email resets the password, so changing it takes the password.
            'current_password' => [Rule::requiredIf($request->input('email') !== $user->email), 'nullable', 'current_password'],
            'company_name' => 'nullable|string|max:255',
            'website' => 'nullable|url:http,https|max:255',
        ]);

        $user->fill([
            'name' => $validated['name'],
            'email' => $validated['email'],
        ]);
        $emailChanged = $user->isDirty('email');
        if ($emailChanged) {
            $user->email_verified_at = null;
        }
        $user->save();

        if ($emailChanged) {
            $user->sendEmailVerificationNotification();
        }

        // Only owner / client admin can change company profile
        if ($client && $user->canManageClientProfile($client)) {
            $client->update([
                'company_name' => $validated['company_name'] ?? $client->company_name,
                'website' => $validated['website'] ?? $client->website,
            ]);
        }

        return back()->with('success', 'Profile updated successfully.');
    }

    public function updatePassword(Request $request)
    {
        $validated = $request->validate([
            'current_password' => 'required|current_password',
            'password' => ['required', 'confirmed', Password::defaults()],
        ]);

        /** @var User $user */
        $user = Auth::user();
        $user->update([
            'password' => Hash::make($validated['password']),
        ]);

        return back()->with('success', 'Password updated successfully.');
    }

    public function updateBrand(Request $request)
    {
        /** @var User $user */
        $user = Auth::user();
        $client = $user->client();

        if (! $client) {
            return back()->withErrors(['error' => 'Client profile not found.']);
        }

        if (! $user->canManageBrand($client)) {
            abort(403, 'You do not have permission to update brand voice.');
        }

        $validated = $request->validate([
            'brand_tone' => 'required|string|max:100',
            'brand_keywords' => 'nullable|string|max:1000',
            'brand_avoid_words' => 'nullable|string|max:1000',
            'company_description' => 'nullable|string|max:2000',
        ]);

        $client->update($validated);

        return back()->with('success', 'Brand voice updated successfully.');
    }

    public function updateNotifications(Request $request)
    {
        $validated = $request->validate([
            'new_content_ready' => 'boolean',
            'monthly_reports' => 'boolean',
            'weekly_digest' => 'boolean',
            'product_updates' => 'boolean',
            'marketing_emails' => 'boolean',
            'renewal_reminders' => 'boolean',
        ]);

        /** @var User $user */
        $user = Auth::user();

        $user->update([
            'notification_preferences' => [
                'new_content_ready' => (bool) ($validated['new_content_ready'] ?? false),
                'monthly_reports' => (bool) ($validated['monthly_reports'] ?? false),
                'weekly_digest' => (bool) ($validated['weekly_digest'] ?? false),
                'product_updates' => (bool) ($validated['product_updates'] ?? false),
                'marketing_emails' => (bool) ($validated['marketing_emails'] ?? false),
                'renewal_reminders' => (bool) ($validated['renewal_reminders'] ?? false),
            ],
        ]);

        return back()->with('success', 'Notification preferences saved.');
    }

    public function uploadLogo(Request $request)
    {
        $request->validate([
            // No SVG: an SVG can carry script.
            'logo' => 'required|file|max:5120|mimes:png,jpg,jpeg,webp',
        ]);

        /** @var User $user */
        $user = Auth::user();
        $client = $user->client();

        if (! $client) {
            return back()->withErrors(['error' => 'Client not found.']);
        }

        if (! $user->canManageBrand($client)) {
            abort(403, 'You do not have permission to update brand assets.');
        }

        $path = PrivateFiles::store($request->file('logo'), 'brand-assets/'.$client->id.'/logo', 'logo');
        PrivateFiles::delete($client->logo_path);

        $client->update(['logo_path' => $path]);

        return back()->with('success', 'Logo uploaded successfully.');
    }

    public function deleteLogo()
    {
        /** @var User $user */
        $user = Auth::user();
        $client = $user->client();

        if (! $client) {
            return back()->withErrors(['error' => 'Client not found.']);
        }

        if (! $user->canManageBrand($client)) {
            abort(403, 'You do not have permission to update brand assets.');
        }

        PrivateFiles::delete($client->logo_path);

        $client->update(['logo_path' => null]);

        return back()->with('success', 'Logo removed.');
    }

    public function uploadStyleGuide(Request $request)
    {
        $request->validate([
            // PDF and plain text only: these are the formats the AI writer can read.
            'style_guide' => 'required|file|max:10240|mimes:pdf,txt,md',
        ]);

        /** @var User $user */
        $user = Auth::user();
        $client = $user->client();

        if (! $client) {
            return back()->withErrors(['error' => 'Client not found.']);
        }

        if (! $user->canManageBrand($client)) {
            abort(403, 'You do not have permission to update brand assets.');
        }

        $path = PrivateFiles::store($request->file('style_guide'), 'brand-assets/'.$client->id.'/style-guide', 'style_guide');

        PrivateFiles::delete($client->style_guide_path);

        $client->update(['style_guide_path' => $path]);

        return back()->with('success', 'Style guide uploaded successfully.');
    }

    public function deleteStyleGuide()
    {
        /** @var User $user */
        $user = Auth::user();
        $client = $user->client();

        if (! $client) {
            return back()->withErrors(['error' => 'Client not found.']);
        }

        if (! $user->canManageBrand($client)) {
            abort(403, 'You do not have permission to update brand assets.');
        }

        PrivateFiles::delete($client->style_guide_path);

        $client->update(['style_guide_path' => null]);

        return back()->with('success', 'Style guide removed.');
    }

    public function updateBrandColors(Request $request)
    {
        $validated = $request->validate([
            'brand_colors' => 'nullable|array|max:8',
            'brand_colors.*' => 'string|regex:/^#[0-9A-Fa-f]{6}$/',
        ]);

        /** @var User $user */
        $user = Auth::user();
        $client = $user->client();

        if (! $client) {
            return back()->withErrors(['error' => 'Client not found.']);
        }

        if (! $user->canManageBrand($client)) {
            abort(403, 'You do not have permission to update brand assets.');
        }

        $client->update([
            'brand_colors' => $validated['brand_colors'] ?? [],
        ]);

        return back()->with('success', 'Brand colors saved.');
    }
}
