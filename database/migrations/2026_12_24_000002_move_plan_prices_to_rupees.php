<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/*
 * Plans are now priced in rupees (Rs 2,999 / 5,999 / 11,999) instead of the
 * old 400 / 800 / 1,500. Running subscriptions move to the new price, and so
 * do invoices not paid yet that were raised at an old plan price. Paid
 * invoices stay as they were: they are records of what was paid.
 */
return new class extends Migration
{
    private const OLD = ['starter' => 400, 'growth' => 800, 'premium' => 1500];

    public function up(): void
    {
        foreach (self::OLD as $plan => $old) {
            $new = (int) config("verbena.plans.{$plan}.price");

            $clients = DB::table('subscriptions')->where('plan', $plan)->where('price', $old)->pluck('client_id');
            DB::table('subscriptions')->where('plan', $plan)->where('price', $old)->update(['price' => $new]);

            DB::table('invoices')
                ->whereIn('client_id', $clients)
                ->where('status', '!=', 'paid')
                ->whereNull('plan')
                ->where('amount', $old)
                ->update(['amount' => $new]);
        }
    }

    public function down(): void
    {
        // Prices are not moved back.
    }
};
