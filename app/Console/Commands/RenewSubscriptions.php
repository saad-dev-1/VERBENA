<?php

namespace App\Console\Commands;

use App\Mail\SubscriptionRenewedMail;
use App\Models\Invoice;
use App\Models\Subscription;
use Carbon\Carbon;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class RenewSubscriptions extends Command
{
    protected $signature = 'subscriptions:renew';

    protected $description = 'Renew active subscriptions and generate invoices';

    public function handle(): int
    {
        $now = Carbon::now();
        $renewed = 0;
        $skipped = 0;
        $failed = 0;

        $subscriptions = Subscription::where('status', 'active')
            ->whereNotNull('renews_at')
            ->where('renews_at', '<=', $now)
            ->with('client.user')
            ->get();

        $this->info("Found {$subscriptions->count()} subscriptions due for renewal.");

        foreach ($subscriptions as $subscription) {
            try {
                $client = $subscription->client;

                if (! $client) {
                    $this->warn("Subscription #{$subscription->id}: Client not found, skipping.");
                    $skipped++;

                    continue;
                }

                // One invoice per billing period, named by the day the period starts.
                $periodStart = Carbon::parse($subscription->renews_at);
                $invoiceNumber = 'INV-'.$periodStart->format('Ymd').'-'.str_pad($client->id, 3, '0', STR_PAD_LEFT);
                $invoiceExists = Invoice::where('invoice_number', $invoiceNumber)->exists();

                if ($invoiceExists) {
                    // Already billed: just move on to the next period.
                    $subscription->update(['renews_at' => $periodStart->copy()->addMonth()]);
                    $skipped++;

                    continue;
                }

                // Create new invoice
                $invoice = Invoice::create([
                    'client_id' => $client->id,
                    'invoice_number' => $invoiceNumber,
                    'amount' => $subscription->price,
                    'status' => 'unpaid',
                    'issued_at' => $now,
                    'paid_at' => null,
                ]);

                // Extend subscription renewal date
                $subscription->update([
                    'renews_at' => $periodStart->copy()->addMonth(),
                ]);

                // Send renewal notification email if user enabled it
                $user = $client->user;
                if ($user && $user->email && $user->wantsNotification('monthly_reports')) {
                    try {
                        Mail::to($user->email)->send(new SubscriptionRenewedMail($invoice, $subscription));
                    } catch (\Exception $e) {
                        Log::warning('Renewal email failed', ['error' => $e->getMessage()]);
                    }
                }

                Log::info('Subscription renewed', [
                    'subscription_id' => $subscription->id,
                    'invoice_id' => $invoice->id,
                    'client_id' => $client->id,
                ]);

                $this->info("✓ Renewed subscription #{$subscription->id} → Invoice {$invoiceNumber}");
                $renewed++;

            } catch (\Exception $e) {
                Log::error('Subscription renewal failed', [
                    'subscription_id' => $subscription->id,
                    'error' => $e->getMessage(),
                ]);
                $this->error("✗ Failed subscription #{$subscription->id}: {$e->getMessage()}");
                $failed++;
            }
        }

        $this->newLine();
        $this->info('═══════════════════════════════════');
        $this->info("✅ Renewed: {$renewed}");
        $this->info("⏭️  Skipped: {$skipped}");
        $this->info("❌ Failed:  {$failed}");
        $this->info('═══════════════════════════════════');

        return Command::SUCCESS;
    }
}
