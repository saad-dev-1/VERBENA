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

        'methods' => [

            'bank_transfer' => [
                'label' => 'Bank Transfer',
                'enabled' => true,
                'instructions' => 'Transfer the invoice amount to the bank account below. Then submit the transaction reference number.',
                'details' => [
                    'Bank Name' => env('VERBENA_BANK_NAME', 'Meezan Bank'),
                    'Account Title' => env('VERBENA_BANK_TITLE', 'Verbena Studio'),
                    'Account Number' => env('VERBENA_BANK_ACCOUNT', '01234567890123'),
                    'IBAN' => env('VERBENA_BANK_IBAN', 'PK00MEZN0000000123456789'),
                    'SWIFT (for intl)' => env('VERBENA_BANK_SWIFT', 'MEZNPKKA'),
                ],
            ],

            'jazzcash' => [
                'label' => 'JazzCash',
                'enabled' => true,
                'instructions' => 'Send the amount to the JazzCash number below. Use your invoice number as the reference.',
                'details' => [
                    'Account Title' => env('VERBENA_JAZZCASH_TITLE', 'Verbena Studio'),
                    'Mobile Number' => env('VERBENA_JAZZCASH_NUMBER', '0300-0000000'),
                ],
            ],

            'easypaisa' => [
                'label' => 'Easypaisa',
                'enabled' => true,
                'instructions' => 'Send the amount to the Easypaisa account below. Use your invoice number as the reference.',
                'details' => [
                    'Account Title' => env('VERBENA_EASYPAISA_TITLE', 'Verbena Studio'),
                    'Mobile Number' => env('VERBENA_EASYPAISA_NUMBER', '0300-0000000'),
                ],
            ],

            'payoneer' => [
                'label' => 'Payoneer',
                'enabled' => true,
                'instructions' => 'Send payment via Payoneer to the email below. Then submit the Payoneer transaction ID.',
                'details' => [
                    'Payoneer Email' => env('VERBENA_PAYONEER_EMAIL', 'payments@example.com'),
                ],
            ],

            'wise' => [
                'label' => 'Wise',
                'enabled' => true,
                'instructions' => 'Send payment via Wise using the details below. Then submit the Wise transaction reference.',
                'details' => [
                    'Account Holder' => env('VERBENA_WISE_HOLDER', 'Verbena Studio'),
                    'Email' => env('VERBENA_WISE_EMAIL', 'payments@example.com'),
                ],
            ],

            'other' => [
                'label' => 'Other / Custom',
                'enabled' => true,
                'instructions' => 'If you used a different method, describe it below along with the reference number.',
                'details' => [],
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

    'plans' => [
        'starter' => ['price' => 400, 'limits' => ['blog' => 2, 'social' => 10, 'email' => 0]],
        'growth' => ['price' => 800, 'limits' => ['blog' => 4, 'social' => 20, 'email' => 2]],
        'premium' => ['price' => 1500, 'limits' => ['blog' => 8, 'social' => 40, 'email' => 4]],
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
