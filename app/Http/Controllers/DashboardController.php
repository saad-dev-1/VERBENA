<?php

namespace App\Http\Controllers;

use App\Models\ContentPiece;
use App\Models\Testimonial;
use App\Models\User;
use App\Services\PlanUsage;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index(PlanUsage $usage)
    {
        /** @var User $user */
        $user = Auth::user();
        $client = $user->client();

        $stats = ['delivered' => 0, 'pending' => 0, 'total' => 0, 'words_written' => 0];
        $planLimits = ['blogs' => 0, 'social' => 0, 'emails' => 0];
        $thisMonth = ['blogs' => 0, 'social' => 0, 'emails' => 0];

        if ($client) {
            $row = ContentPiece::where('client_id', $client->id)
                ->selectRaw("
                    COUNT(*) as total,
                    SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) as delivered,
                    SUM(CASE WHEN status = 'review' THEN 1 ELSE 0 END) as pending,
                    COALESCE(SUM(word_count), 0) as words_written
                ")
                ->toBase()
                ->first();

            $stats = [
                'delivered' => (int) ($row->delivered ?? 0),
                'pending' => (int) ($row->pending ?? 0),
                'total' => (int) ($row->total ?? 0),
                'words_written' => (int) ($row->words_written ?? 0),
            ];

            // Same numbers the plan limit is enforced on.
            $summary = $usage->summary($client)['types'];
            $planLimits = ['blogs' => $summary['blog']['limit'], 'social' => $summary['social']['limit'], 'emails' => $summary['email']['limit']];
            $thisMonth = ['blogs' => $summary['blog']['used'], 'social' => $summary['social']['used'], 'emails' => $summary['email']['used']];
        }

        $existingTestimonial = $client ? Testimonial::where('client_id', $client->id)->latest()->first() : null;

        return Inertia::render('Dashboard', [
            'stats' => $stats,
            'recentContent' => $client
                ? ContentPiece::where('client_id', $client->id)
                    ->select('id', 'title', 'type', 'status', 'word_count', 'created_at')
                    ->latest()
                    ->take(4)
                    ->get()
                : collect(),
            'subscription' => $client ? $usage->currentSubscription($client) : null,
            'planLimits' => $planLimits,
            'thisMonth' => $thisMonth,
            'onboarding' => [
                'completed' => $user->hasCompletedOnboarding(),
                'welcomeSeen' => $user->welcome_modal_seen,
                'steps' => [
                    'has_requested_content' => $client ? ContentPiece::where('client_id', $client->id)->exists() : false,
                    'has_brand_voice' => $client ? $this->hasBrandVoice($client) : false,
                    'has_logo' => $client ? $client->hasLogo() : false,
                    'has_viewed_reports' => $user->viewed_reports_at !== null,
                ],
            ],
            'testimonial' => [
                'published_content_count' => $stats['delivered'],
                'existing' => $existingTestimonial ? [
                    'status' => $existingTestimonial->status,
                    'content' => $existingTestimonial->content,
                    'rating' => $existingTestimonial->rating,
                ] : null,
            ],
        ]);
    }

    private function hasBrandVoice($client): bool
    {
        return ! empty($client->brand_keywords)
            || ! empty($client->brand_avoid_words)
            || ! empty($client->company_description)
            || ! empty($client->logo_path)
            || ! empty($client->style_guide_path)
            || (is_array($client->brand_colors) && count($client->brand_colors) > 0)
            || ($client->brand_tone && $client->brand_tone !== 'Professional');
    }
}
