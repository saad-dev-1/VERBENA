<?php

use Illuminate\Support\Facades\Schedule;

// On Vercel the same jobs run from /cron/daily (see vercel.json).
Schedule::command('subscriptions:renew')->daily()->at('04:00');
Schedule::command('subscriptions:send-reminders --days=3')->daily()->at('04:05');
Schedule::command('subscriptions:expire')->daily()->at('04:10');
Schedule::command('verbena:backup')->daily()->at('04:15');
