<?php

namespace App\Console\Commands;

use App\Models\Invoice;
use App\Models\Subscription;
use Carbon\Carbon;
use Illuminate\Console\Command;

class GenerateMonthlyInvoices extends Command
{
    protected $signature = 'invoices:generate-monthly';
    protected $description = 'Generate monthly invoices for all active subscriptions';

    public function handle(): int
    {
        $currentMonth = Carbon::now()->format('Y-m');
        $generated = 0;
        $skipped = 0;

        $subscriptions = Subscription::where('status', 'active')
            ->with('client')
            ->get();

        foreach ($subscriptions as $subscription) {
            if (!$subscription->client) {
                $skipped++;
                continue;
            }

            // Check if invoice already exists for this month
            $invoiceNumber = 'INV-' . $currentMonth . '-' . str_pad($subscription->client->id, 3, '0', STR_PAD_LEFT);

            $exists = Invoice::where('invoice_number', $invoiceNumber)->exists();
            if ($exists) {
                $skipped++;
                continue;
            }

            Invoice::create([
                'client_id' => $subscription->client_id,
                'invoice_number' => $invoiceNumber,
                'amount' => $subscription->price,
                'status' => 'paid',
                'issued_at' => now(),
                'paid_at' => now(),
            ]);

            // Extend the subscription renewal date
            $subscription->update([
                'renews_at' => Carbon::parse($subscription->renews_at ?? now())->addMonth(),
            ]);

            $generated++;
        }

        $this->info("✅ Generated: {$generated} invoices");
        $this->info("⏭️  Skipped: {$skipped} (already exist or no client)");

        return Command::SUCCESS;
    }
}