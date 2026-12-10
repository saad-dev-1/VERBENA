<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Payment Needs Attention</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #FAFAF8; margin: 0; padding: 32px 16px; color: #0F0F0F;">
    <div style="max-width: 560px; margin: 0 auto; background: #FFFFFF; border: 1px solid #E5E2DC; border-radius: 8px; overflow: hidden;">
        <div style="background: #141414; padding: 24px 32px; color: #F5F1EA;">
            <div style="font-family: Georgia, serif; font-size: 24px;"><img src="{{ url('/images/brand/mark-on-dark.png') }}" width="28" height="28" alt="" style="vertical-align: -5px; margin-right: 8px; border: 0;">Verbena</div>
            <div style="font-size: 11px; letter-spacing: 3px; text-transform: uppercase; color: #B8925A; margin-top: 4px;">Payment Review</div>
        </div>

        <div style="padding: 32px;">
            <h1 style="font-family: Georgia, serif; font-size: 22px; margin: 0 0 16px 0;">Your payment submission needs attention</h1>

            <p style="line-height: 1.6;">Hi {{ $client->company_name }},</p>

            <p style="line-height: 1.6;">
                We couldn't verify your payment submission for invoice <strong style="font-family: monospace;">{{ $invoice?->invoice_number }}</strong>.
            </p>

            <div style="background: #FEF3C7; border-left: 4px solid #F59E0B; padding: 16px; margin: 20px 0; border-radius: 4px;">
                <div style="font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: #92400E; margin-bottom: 6px;">Reason</div>
                <div style="color: #78350F; line-height: 1.6;">{{ $reason }}</div>
            </div>

            <p style="line-height: 1.6;">
                Please submit a new payment with the corrected details, or contact support if you believe this is an error.
            </p>

            <a href="{{ $billingUrl }}" style="display: inline-block; background: #B8925A; color: #141414; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500; font-size: 14px;">Try Again</a>
        </div>

        <div style="padding: 16px 32px; background: #FAFAF8; border-top: 1px solid #E5E2DC; font-size: 12px; color: #6E6A63; text-align: center;">
            Verbena — Words that work.
        </div>
    </div>
</body>
</html>