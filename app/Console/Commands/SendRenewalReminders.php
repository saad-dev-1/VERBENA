<?php

namespace App\Console\Commands;

use App\Mail\RenewalReminderMail;
use App\Models\Subscription;
use Carbon\Carbon;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class SendRenewalReminders extends Command
{
    protected $signature = 'subscriptions:send-reminders {--days=3}';

    protected $description = 'Send renewal reminder emails N days before renewal';

    public function handle(): int
    {
        $daysBefore = (int) $this->option('days');
        $targetDate = Carbon::now()->addDays($daysBefore)->startOfDay();
        $targetDateEnd = $targetDate->copy()->endOfDay();

        $sent = 0;
        $skipped = 0;

        $subscriptions = Subscription::where('status', 'active')
            ->whereNotNull('renews_at')
            ->whereBetween('renews_at', [$targetDate, $targetDateEnd])
            ->with('client.user')
            ->get();

        $this->info("Found {$subscriptions->count()} subscriptions renewing in {$daysBefore} days.");

        foreach ($subscriptions as $subscription) {
            $user = $subscription->client?->user;

            if (! $user || ! $user->email) {
                $skipped++;

                continue;
            }

            // Check if user wants notifications
            if (! $user->wantsNotification('renewal_reminders')) {
                $skipped++;

                continue;
            }

            try {
                Mail::to($user->email)->send(new RenewalReminderMail($subscription));

                Log::info('Renewal reminder sent', [
                    'subscription_id' => $subscription->id,
                    'user_id' => $user->id,
                ]);

                $this->info("✓ Reminder sent for subscription #{$subscription->id}");
                $sent++;
            } catch (\Exception $e) {
                Log::warning('Renewal reminder failed', [
                    'subscription_id' => $subscription->id,
                    'error' => $e->getMessage(),
                ]);
                $this->error("✗ Failed for subscription #{$subscription->id}");
            }
        }

        $this->newLine();
        $this->info("Sent: {$sent} | Skipped: {$skipped}");

        return Command::SUCCESS;
    }
}
