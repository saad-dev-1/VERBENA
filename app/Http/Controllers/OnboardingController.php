<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class OnboardingController extends Controller
{
    public function markWelcomeSeen()
    {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        $user->update(['welcome_modal_seen' => true]);

        return back();
    }

    public function complete()
    {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        $user->update([
            'onboarding_completed_at' => now(),
            'welcome_modal_seen' => true,
        ]);

        return back()->with('success', 'Onboarding complete! Welcome to Verbena.');
    }
}