<?php

return [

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
                    'Payoneer Email' => env('VERBENA_PAYONEER_EMAIL', 'payments@verbena.studio'),
                ],
            ],

            'wise' => [
                'label' => 'Wise',
                'enabled' => true,
                'instructions' => 'Send payment via Wise using the details below. Then submit the Wise transaction reference.',
                'details' => [
                    'Account Holder' => env('VERBENA_WISE_HOLDER', 'Verbena Studio'),
                    'Email' => env('VERBENA_WISE_EMAIL', 'payments@verbena.studio'),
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

];