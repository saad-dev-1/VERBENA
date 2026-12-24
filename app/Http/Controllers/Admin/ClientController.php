<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Client;
use App\Models\Invoice;
use App\Support\Impersonation;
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

        if ($client->user->is_admin) {
            return back()->withErrors(['error' => 'Admin accounts cannot be impersonated.']);
        }

        Impersonation::start($client->user);

        return redirect('/dashboard')->with('success', 'Now viewing as '.$client->user->name);
    }

    /** Open to any signed-in user: while impersonating, the admin is signed in as the client. */
    public function stopImpersonating()
    {
        abort_unless(Impersonation::active(), 403);

        return Impersonation::stop()
            ? redirect('/admin/dashboard')->with('success', 'Returned to admin account.')
            : redirect('/login');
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
                'Rs '.number_format($mrr),
                'Rs '.number_format((int) $totalRevenue),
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
                    $this->csvText($client->company_name),
                    $this->csvText($client->user?->name),
                    $this->csvText($client->user?->email),
                    $this->csvText($client->industry),
                    $sub?->plan ? ucfirst($sub->plan) : 'No Plan',
                    $sub?->price ? 'Rs '.number_format($sub->price).'/mo' : '—',
                    ucfirst($client->status),
                    $client->content_pieces_count,
                    'Rs '.number_format((int) $totalPaid),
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

    /** Stops a spreadsheet from running client-typed text as a formula. */
    private function csvText(?string $value): string
    {
        $value ??= '—';

        return preg_match('/^\s*[=+\-@]/', $value) ? "'".$value : $value;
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
