<?php

use Illuminate\Support\Facades\Schedule;

Schedule::command('subscriptions:renew')->daily()->at('04:00');
Schedule::command('subscriptions:send-reminders --days=3')->daily()->at('05:00');
Schedule::command('invoices:generate-monthly')->monthlyOn(1, '04:00');

// Daily backup at 2 AM (clean at 1:30 AM before new backup)
Schedule::command('backup:clean')->daily()->at('01:30');
Schedule::command('backup:run')->daily()->at('02:00');