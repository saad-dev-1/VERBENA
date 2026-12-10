<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Client;
use App\Models\ContactMessage;
use App\Models\ContentPiece;
use App\Models\Invoice;
use App\Models\PaymentSubmission;
use App\Models\Subscription;
use App\Models\SupportTicket;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function dashboard()
    {
        $totalClients = Client::count();
        $activeClients = Client::where('status', 'active')->count();
        $suspendedClients = Client::where('status', 'suspended')->count();

        $activeSubscriptions = Subscription::where('status', 'active')->get();
        $mrr = $activeSubscriptions->sum('price');
        $arr = $mrr * 12;

        $cancelledSubscriptions = Subscription::where('status', 'cancelled')->count();
        $totalSubscriptions = Subscription::count();
        $churnRate = $totalSubscriptions > 0
            ? round(($cancelledSubscriptions / $totalSubscriptions) * 100, 1)
            : 0;

        $totalContent = ContentPiece::count();
        $publishedContent = ContentPiece::where('status', 'published')->count();
        $pendingContent = ContentPiece::where('status', 'review')->count();

        $totalRevenue = Invoice::where('status', 'paid')->sum('amount');
        $unpaidRevenue = Invoice::where('status', '!=', 'paid')->sum('amount');

        $unreadMessages = ContactMessage::whereNull('read_at')->count();
        $openTickets = SupportTicket::whereIn('status', ['open', 'in_progress'])->count();
        $pendingPayments = PaymentSubmission::where('status', 'pending')->count();

        $revenueByMonth = [];
        $clientsByMonth = [];
        for ($i = 5; $i >= 0; $i--) {
            $date = now()->subMonths($i);

            $monthRevenue = Invoice::where('status', 'paid')
                ->whereYear('paid_at', $date->year)
                ->whereMonth('paid_at', $date->month)
                ->sum('amount');

            $monthClients = Client::whereYear('created_at', $date->year)
                ->whereMonth('created_at', $date->month)
                ->count();

            $revenueByMonth[] = [
                'month' => $date->format('M'),
                'revenue' => (int) $monthRevenue,
            ];

            $clientsByMonth[] = [
                'month' => $date->format('M'),
                'clients' => $monthClients,
            ];
        }

        $topClients = Client::with([
            'user',
            'subscription' => function ($q) {
                $q->whereIn('status', ['active', 'cancelled'])->latest();
            },
        ])
            ->withCount('contentPieces')
            ->get()
            ->map(function ($client) {
                $totalPaid = Invoice::where('client_id', $client->id)
                    ->where('status', 'paid')
                    ->sum('amount');

                $sub = $client->subscription->first();

                return [
                    'id' => $client->id,
                    'company_name' => $client->company_name,
                    'user_email' => $client->user?->email,
                    'plan' => $sub?->plan,
                    'monthly_price' => $sub?->price ?? 0,
                    'total_paid' => (int) $totalPaid,
                    'content_count' => $client->content_pieces_count,
                ];
            })
            ->sortByDesc('total_paid')
            ->take(5)
            ->values();

        $recentClients = Client::with('user')->latest()->take(5)->get();
        $recentContent = ContentPiece::with('client')->latest()->take(5)->get();
        $recentInvoices = Invoice::with('client')
            ->where('status', 'paid')
            ->latest('paid_at')
            ->take(5)
            ->get();

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'total_clients' => $totalClients,
                'active_clients' => $activeClients,
                'suspended_clients' => $suspendedClients,
                'mrr' => $mrr,
                'arr' => $arr,
                'churn_rate' => $churnRate,
                'total_content' => $totalContent,
                'published_content' => $publishedContent,
                'pending_content' => $pendingContent,
                'total_revenue' => (int) $totalRevenue,
                'unpaid_revenue' => (int) $unpaidRevenue,
                'unread_messages' => $unreadMessages,
                'open_tickets' => $openTickets,
                'pending_payments' => $pendingPayments,
            ],
            'revenueByMonth' => $revenueByMonth,
            'clientsByMonth' => $clientsByMonth,
            'topClients' => $topClients,
            'recentClients' => $recentClients,
            'recentContent' => $recentContent,
            'recentInvoices' => $recentInvoices,
        ]);
    }
}
