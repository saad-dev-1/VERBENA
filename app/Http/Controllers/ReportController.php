<?php

namespace App\Http\Controllers;

use App\Models\ContentPiece;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class ReportController extends Controller
{
    public function index()
    {
        /** @var User $user */
        $user = Auth::user();
        if (! $user->viewed_reports_at) {
            $user->update(['viewed_reports_at' => now()]);
        }

        $client = $user->client();

        if (! $client) {
            return Inertia::render('Reports', ['stats' => null, 'monthlyData' => [], 'contentBreakdown' => []]);
        }

        $totals = ContentPiece::where('client_id', $client->id)
            ->selectRaw("
                COUNT(*) as total,
                SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) as published,
                COALESCE(SUM(word_count), 0) as words,
                SUM(CASE WHEN type = 'blog' THEN 1 ELSE 0 END) as blog,
                SUM(CASE WHEN type = 'social' THEN 1 ELSE 0 END) as social,
                SUM(CASE WHEN type = 'email' THEN 1 ELSE 0 END) as email
            ")
            ->toBase()
            ->first();

        $monthExpr = match (DB::connection()->getDriverName()) {
            'sqlite' => "strftime('%Y-%m', created_at)",
            'pgsql' => "TO_CHAR(created_at, 'YYYY-MM')",
            default => "DATE_FORMAT(created_at, '%Y-%m')",
        };

        $monthlyRaw = ContentPiece::where('client_id', $client->id)
            ->where('created_at', '>=', now()->subMonths(3)->startOfMonth())
            ->selectRaw("{$monthExpr} as month, COUNT(*) as count")
            ->groupByRaw($monthExpr)
            ->toBase()
            ->pluck('count', 'month')
            ->toArray();

        $monthlyData = [];
        for ($i = 3; $i >= 0; $i--) {
            $date = now()->subMonthsNoOverflow($i);
            $monthlyData[] = ['month' => $date->format('M'), 'count' => (int) ($monthlyRaw[$date->format('Y-m')] ?? 0)];
        }

        return Inertia::render('Reports', [
            'stats' => [
                'total_content' => (int) $totals->total,
                'published_content' => (int) $totals->published,
                'total_words' => (int) $totals->words,
                'monthly_growth' => $monthlyData[3]['count'] - $monthlyData[0]['count'],
            ],
            'monthlyData' => $monthlyData,
            'contentBreakdown' => [
                'blog' => (int) ($totals->blog ?? 0),
                'social' => (int) ($totals->social ?? 0),
                'email' => (int) ($totals->email ?? 0),
            ],
        ]);
    }
}
