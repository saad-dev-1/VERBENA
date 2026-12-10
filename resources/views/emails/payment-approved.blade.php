<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Payment Confirmed</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #FAFAF8; margin: 0; padding: 32px 16px; color: #0F0F0F;">
    <div style="max-width: 560px; margin: 0 auto; background: #FFFFFF; border: 1px solid #E5E2DC; border-radius: 8px; overflow: hidden;">
        <div style="background: #141414; padding: 24px 32px; color: #F5F1EA;">
            <div style="font-family: Georgia, serif; font-size: 24px;"><img src="{{ url('/images/brand/mark-on-dark.png') }}" width="28" height="28" alt="" style="vertical-align: -5px; margin-right: 8px; border: 0;">Verbena</div>
            <div style="font-size: 11px; letter-spacing: 3px; text-transform: uppercase; color: #B8925A; margin-top: 4px;">Payment Confirmed</div>
        </div>

        <div style="padding: 32px;">
            <h1 style="font-family: Georgia, serif; font-size: 22px; margin: 0 0 16px 0;">Payment received. Thank you.</h1>

            <p style="line-height: 1.6;">
                Hi {{ $client->company_name }},
            </p>

            <p style="line-height: 1.6;">
                We've verified your payment for invoice <strong style="font-family: monospace;">{{ $invoice?->invoice_number }}</strong>.
            </p>

            <table style="width: 100%; border-collapse: collapse; margin: 24px 0; padding: 16px; background: #F5F1EA; border-radius: 6px; font-size: 14px;">
                <tr>
                    <td style="padding: 10px 16px; color: #6E6A63;">Amount</td>
                    <td style="padding: 10px 16px; text-align: right; font-weight: 600;">${{ number_format($submission->amount, 2) }}</td>
                </tr>
                <tr>
                    <td style="padding: 10px 16px; color: #6E6A63;">Method</td>
                    <td style="padding: 10px 16px; text-align: right;">{{ $submission->methodLabel() }}</td>
                </tr>
                <tr>
                    <td style="padding: 10px 16px; color: #6E6A63;">Date</td>
                    <td style="padding: 10px 16px; text-align: right;">{{ $submission->reviewed_at?->format('M d, Y') }}</td>
                </tr>
            </table>

            <p style="line-height: 1.6;">Your subscription continues without interruption.</p>

            <a href="{{ $billingUrl }}" style="display: inline-block; background: #B8925A; color: #141414; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500; font-size: 14px;">View Billing</a>
        </div>

        <div style="padding: 16px 32px; background: #FAFAF8; border-top: 1px solid #E5E2DC; font-size: 12px; color: #6E6A63; text-align: center;">
            Verbena — Words that work.
        </div>
    </div>
</body>
</html>