<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Client;
use App\Models\Invoice;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class ClientController extends Controller
{
    public function clients()
    {
        $clients = Client::with([
            'user',
            'subscription' => function ($q) {
                $q->whereIn('status', ['active', 'cancelled'])->latest();
            },
        ])
            ->withCount('contentPieces')
            ->latest()
            ->get()
            ->map(function ($client) {
                $sub = $client->subscription->first();

                return [
                    'id' => $client->id,
                    'company_name' => $client->company_name,
                    'user_name' => $client->user?->name,
                    'user_email' => $client->user?->email,
                    'industry' => $client->industry,
                    'status' => $client->status,
                    'content_count' => $client->content_pieces_count,
                    'plan' => $sub?->plan,
                    'price' => $sub?->price,
                    'subscription_status' => $sub?->status,
                    'created_at' => $client->created_at,
                ];
            });

        return Inertia::render('Admin/Clients', [
            'clients' => $clients,
        ]);
    }

    public function toggleClientStatus(Client $client)
    {
        $client->update([
            'status' => $client->status === 'active' ? 'suspended' : 'active',
        ]);

        return back()->with('success', 'Client status updated.');
    }

    public function impersonate(Client $client)
    {
        if (! $client->user) {
            return back()->withErrors(['error' => 'Client user not found.']);
        }

        session([
            'impersonator_id' => Auth::id(),
            'impersonating' => true,
            'impersonating_since' => now()->timestamp,
        ]);

        Auth::login($client->user);

        return redirect('/dashboard')->with('success', 'Now viewing as '.$client->user->name);
    }

    public function stopImpersonating()
    {
        $adminId = session('impersonator_id');

        session()->forget(['impersonator_id', 'impersonating', 'impersonating_since']);

        if (! $adminId) {
            return redirect('/admin/dashboard');
        }

        Auth::loginUsingId($adminId);

        return redirect('/admin/dashboard')->with('success', 'Returned to admin account.');
    }

    public function exportClients()
    {
        $clients = Client::with('user')
            ->withCount('contentPieces')
            ->get();

        $filename = 'Verbena-Clients-Report-'.now()->format('Y-m-d').'.csv';

        $headers = [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ];

        $callback = function () use ($clients) {
            $file = fopen('php://output', 'w');
            fprintf($file, chr(0xEF).chr(0xBB).chr(0xBF));

            fputcsv($file, ['VERBENA — CLIENT REPORT']);
            fputcsv($file, ['AI-Native Content Studio']);
            fputcsv($file, ['Generated: '.now()->format('F j, Y · g:i A').' PKT']);
            fputcsv($file, ['Total Clients: '.$clients->count()]);
            fputcsv($file, []);
            fputcsv($file, []);

            $activeCount = $clients->where('status', 'active')->count();
            $suspendedCount = $clients->where('status', 'suspended')->count();

            $mrr = $clients->sum(function ($client) {
                $sub = $client->subscription()->where('status', 'active')->latest()->first();

                return $sub?->price ?? 0;
            });

            $totalRevenue = Invoice::where('status', 'paid')->sum('amount');

            fputcsv($file, ['SUMMARY']);
            fputcsv($file, ['Active Clients', 'Suspended Clients', 'Monthly Recurring Revenue', 'Total Lifetime Revenue']);
            fputcsv($file, [
                $activeCount,
                $suspendedCount,
                '$'.number_format($mrr),
                '$'.number_format((int) $totalRevenue),
            ]);
            fputcsv($file, []);
            fputcsv($file, []);

            fputcsv($file, ['CLIENT DETAILS']);
            fputcsv($file, []);

            fputcsv($file, [
                'ID', 'Company Name', 'Contact Name', 'Email Address', 'Industry',
                'Current Plan', 'Monthly Price', 'Status', 'Content Pieces', 'Total Paid', 'Signup Date',
            ]);

            foreach ($clients as $client) {
                $sub = $client->subscription()->whereIn('status', ['active', 'cancelled'])->latest()->first();
                $totalPaid = Invoice::where('client_id', $client->id)->where('status', 'paid')->sum('amount');

                fputcsv($file, [
                    '#'.str_pad($client->id, 4, '0', STR_PAD_LEFT),
                    $client->company_name,
                    $client->user?->name ?? '—',
                    $client->user?->email ?? '—',
                    $client->industry ?? '—',
                    $sub?->plan ? ucfirst($sub->plan) : 'No Plan',
                    $sub?->price ? '$'.number_format($sub->price).'/mo' : '—',
                    ucfirst($client->status),
                    $client->content_pieces_count,
                    '$'.number_format((int) $totalPaid),
                    $client->created_at->format('M j, Y'),
                ]);
            }

            fputcsv($file, []);
            fputcsv($file, []);
            fputcsv($file, ['—']);
            fputcsv($file, ['Report generated by Verbena Admin Panel']);
            fputcsv($file, [config('verbena.contact_email')]);
            fputcsv($file, ['Built in Pakistan · Serving the World']);

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    public function clientsPdfReport()
    {
        $clients = Client::with('user')
            ->withCount('contentPieces')
            ->get();

        $activeCount = $clients->where('status', 'active')->count();
        $suspendedCount = $clients->where('status', 'suspended')->count();

        $mrr = $clients->sum(function ($client) {
            $sub = $client->subscription()->where('status', 'active')->latest()->first();

            return $sub?->price ?? 0;
        });

        $totalRevenue = Invoice::where('status', 'paid')->sum('amount');

        $clientRows = $clients->map(function ($client) {
            $sub = $client->subscription()->whereIn('status', ['active', 'cancelled'])->latest()->first();
            $totalPaid = Invoice::where('client_id', $client->id)->where('status', 'paid')->sum('amount');

            return [
                'id' => $client->id,
                'company_name' => $client->company_name,
                'user_name' => $client->user?->name ?? '—',
                'user_email' => $client->user?->email ?? '—',
                'industry' => $client->industry ?? '—',
                'plan' => $sub?->plan ? ucfirst($sub->plan) : 'No Plan',
                'price' => $sub?->price ?? 0,
                'status' => $client->status,
                'content_count' => $client->content_pieces_count,
                'total_paid' => (int) $totalPaid,
                'created_at' => $client->created_at,
            ];
        });

        return view('admin.clients-report', [
            'clients' => $clientRows,
            'activeCount' => $activeCount,
            'suspendedCount' => $suspendedCount,
            'mrr' => $mrr,
            'totalRevenue' => $totalRevenue,
            'generatedAt' => now(),
        ]);
    }
}
