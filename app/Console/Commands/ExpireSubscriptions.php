<?php

namespace App\Console\Commands;

use App\Models\Subscription;
use Illuminate\Console\Command;

/** A cancelled plan keeps working to the end of its paid month, then ends. */
class ExpireSubscriptions extends Command
{
    protected $signature = 'subscriptions:expire';

    protected $description = 'End cancelled subscriptions whose paid period is over';

    public function handle(): int
    {
        $count = Subscription::where('status', 'cancelled')
            ->whereNotNull('renews_at')
            ->where('renews_at', '<=', now())
            ->update(['status' => 'expired']);

        $this->info("Expired {$count} cancelled subscriptions.");

        return self::SUCCESS;
    }
}
