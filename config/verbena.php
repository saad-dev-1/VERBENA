<?php

return [

    // Public contact address shown in the footer, contact page, legal pages,
    // invoices and reports.
    'contact_email' => env('VERBENA_CONTACT_EMAIL', 'hello@example.com'),

    /*
    |--------------------------------------------------------------------------
    | Payment Receiving Details
    |--------------------------------------------------------------------------
    |
    | Yeh details client ko payment modal mein dikhayi jaati hain.
    | Client in accounts mein payment karta hai, proof submit karta hai,
    | admin verify karke approve karta hai.
    |
    | Production mein .env se override karna preferred hai.
    |
    */

    'payment' => [

        'company_name' => env('VERBENA_PAYMENT_COMPANY', 'Verbena Studio'),

        // Only accounts with a number are offered; the rest stay hidden.
        // The MANUAL_PAY_* names match Klient, so one set of values serves both.
        'methods' => [

            'easypaisa' => [
                'label' => 'Easypaisa',
                'enabled' => filled(env('MANUAL_PAY_EASYPAISA')),
                'instructions' => 'Send the amount to the Easypaisa account below. Use your invoice number as the reference.',
                'details' => array_filter([
                    'Account Title' => env('MANUAL_PAY_ACCOUNT_TITLE'),
                    'Account Number' => env('MANUAL_PAY_EASYPAISA'),
                ]),
            ],

            'nayapay' => [
                'label' => 'NayaPay',
                'enabled' => filled(env('MANUAL_PAY_NAYAPAY')),
                'instructions' => 'Send the amount to the NayaPay account below. Use your invoice number as the reference.',
                'details' => array_filter([
                    'Account Title' => env('MANUAL_PAY_ACCOUNT_TITLE'),
                    'Account Number' => env('MANUAL_PAY_NAYAPAY'),
                ]),
            ],

            'jazzcash' => [
                'label' => 'JazzCash',
                'enabled' => filled(env('MANUAL_PAY_JAZZCASH')),
                'instructions' => 'Send the amount to the JazzCash account below. Use your invoice number as the reference.',
                'details' => array_filter([
                    'Account Title' => env('MANUAL_PAY_ACCOUNT_TITLE'),
                    'Account Number' => env('MANUAL_PAY_JAZZCASH'),
                ]),
            ],

            'raast' => [
                'label' => 'Raast',
                'enabled' => filled(env('MANUAL_PAY_RAAST_ID')),
                'instructions' => 'Send the amount by Raast from any Pakistani bank app to the ID below.',
                'details' => array_filter([
                    'Account Title' => env('MANUAL_PAY_ACCOUNT_TITLE'),
                    'Raast ID' => env('MANUAL_PAY_RAAST_ID'),
                ]),
            ],

            'bank_transfer' => [
                'label' => 'Bank Transfer',
                'enabled' => filled(env('MANUAL_PAY_BANK_IBAN')),
                'instructions' => 'Transfer the invoice amount to the bank account below, then send the transaction reference.',
                'details' => array_filter([
                    'Bank Name' => env('MANUAL_PAY_BANK_NAME'),
                    'Account Title' => env('MANUAL_PAY_ACCOUNT_TITLE'),
                    'IBAN' => env('MANUAL_PAY_BANK_IBAN'),
                    'SWIFT (for intl)' => env('MANUAL_PAY_BANK_SWIFT'),
                ]),
            ],

            'payoneer' => [
                'label' => 'Payoneer',
                'enabled' => filled(env('MANUAL_PAY_PAYONEER_EMAIL')),
                'instructions' => 'Send payment via Payoneer to the email below, then send the Payoneer transaction ID.',
                'details' => array_filter(['Payoneer Email' => env('MANUAL_PAY_PAYONEER_EMAIL')]),
            ],

            'wise' => [
                'label' => 'Wise',
                'enabled' => filled(env('MANUAL_PAY_WISE_EMAIL')),
                'instructions' => 'Send payment via Wise using the details below, then send the Wise transaction reference.',
                'details' => array_filter([
                    'Account Holder' => env('MANUAL_PAY_ACCOUNT_TITLE'),
                    'Email' => env('MANUAL_PAY_WISE_EMAIL'),
                ]),
            ],

        ],

        // Max file size for proof upload (KB)
        'proof_max_size' => 5120,

        // Accepted proof file types
        'proof_mimes' => 'jpg,jpeg,png,pdf,webp',
    ],

    /*
    |--------------------------------------------------------------------------
    | Plans
    |--------------------------------------------------------------------------
    |
    | Monthly price (USD) and how many pieces of each type a client may
    | generate per calendar month. The Pricing page shows the same numbers.
    |
    */

    /*
    | Where the AI writes: "queue" (a queue worker, the normal setup) or
    | "browser" (serverless hosts with no worker: the request page asks for
    | the draft in its own request, so the form returns at once).
    */
    'ai_generation' => env('AI_GENERATION', env('VERCEL') ? 'browser' : 'queue'),

    // Vercel Cron sends this as a bearer token to /cron/daily.
    'cron_secret' => env('CRON_SECRET'),

    // Where the daily backup is emailed.
    'backup_email' => env('BACKUP_NOTIFICATION_EMAIL', env('MAIL_FROM_ADDRESS')),

    // New sign-ups start on Starter with this many free days, then pay the first invoice.
    'trial_days' => (int) env('TRIAL_DAYS', 30),

    'plans' => [
        // Monthly prices in Pakistani rupees.
        'starter' => ['price' => (int) env('PRICE_STARTER', 2999), 'limits' => ['blog' => 2, 'social' => 10, 'email' => 0]],
        'growth' => ['price' => (int) env('PRICE_GROWTH', 5999), 'limits' => ['blog' => 4, 'social' => 20, 'email' => 2]],
        'premium' => ['price' => (int) env('PRICE_PREMIUM', 11999), 'limits' => ['blog' => 8, 'social' => 40, 'email' => 4]],
    ],

    /*
    | Where uploaded files are kept: "disk" (the private local disk) or
    | "database" (the stored_files table). Serverless hosts such as Vercel
    | have no lasting disk, so they use the database by default.
    */
    'file_store' => env('FILE_STORE', env('VERCEL') ? 'database' : 'disk'),

    'uploads_enabled' => (bool) env('UPLOADS_ENABLED', true),

    /*
    | Run pending migrations on the first request after a deploy (Vercel has
    | no release step). See App\Support\MigrateOnDeploy.
    */
    'auto_migrate' => (bool) env('AUTO_MIGRATE', (bool) env('VERCEL')),

    /*
    | One-click, read-only demo accounts filled with sample data.
    */
    'demo_enabled' => env('DEMO_ENABLED', false),

    /*
    | Public sign-up. The live demo turns it off, so the demo admin only
    | ever sees sample data.
    */
    'registration_enabled' => env('REGISTRATION_ENABLED', true),

];
