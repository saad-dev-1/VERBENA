<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Subscription Renewed</title>
</head>
<body style="margin: 0; padding: 0; background: #FAFAF8; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background: #FAFAF8; padding: 40px 20px;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="background: #FFFFFF; border: 1px solid #E5E2DC; border-radius: 8px; overflow: hidden;">
                    <tr>
                        <td style="background: #1A1A1A; padding: 32px 40px;">
                            <div style="font-family: Georgia, serif; font-size: 28px; color: #F5F1EA;"><img src="{{ url('/images/brand/mark-on-dark.png') }}" width="28" height="28" alt="" style="vertical-align: -5px; margin-right: 8px; border: 0;">Verbena</div>
                            <div style="font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #B8925A; margin-top: 4px;">
                                Subscription Renewed
                            </div>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 40px;">
                            <h1 style="font-family: Georgia, serif; font-size: 30px; color: #0F0F0F; margin: 0 0 16px; line-height: 1.2;">
                                Your subscription is active.
                            </h1>
                            <p style="font-size: 16px; color: #6B6B6B; line-height: 1.6; margin: 0 0 24px;">
                                Your {{ ucfirst($subscription->plan) }} plan has been renewed. A new invoice has been generated for this cycle.
                            </p>

                            <div style="background: #FAFAF8; border: 1px solid #E5E2DC; border-radius: 6px; padding: 20px; margin-bottom: 24px;">
                                <table width="100%" cellpadding="0" cellspacing="0">
                                    <tr>
                                        <td style="font-size: 13px; color: #6B6B6B; padding: 6px 0;">Invoice</td>
                                        <td style="font-size: 13px; color: #0F0F0F; text-align: right; font-family: monospace;">{{ $invoice->invoice_number }}</td>
                                    </tr>
                                    <tr>
                                        <td style="font-size: 13px; color: #6B6B6B; padding: 6px 0;">Plan</td>
                                        <td style="font-size: 13px; color: #0F0F0F; text-align: right;">{{ ucfirst($subscription->plan) }}</td>
                                    </tr>
                                    <tr>
                                        <td style="font-size: 13px; color: #6B6B6B; padding: 6px 0;">Amount</td>
                                        <td style="font-size: 13px; color: #0F0F0F; text-align: right; font-family: monospace;">${{ number_format($invoice->amount, 2) }}</td>
                                    </tr>
                                    <tr>
                                        <td style="font-size: 13px; color: #6B6B6B; padding: 6px 0;">Next renewal</td>
                                        <td style="font-size: 13px; color: #0F0F0F; text-align: right;">{{ $subscription->renews_at->format('F j, Y') }}</td>
                                    </tr>
                                </table>
                            </div>

                            <table cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="background: #B8925A; border-radius: 4px;">
                                        <a href="{{ url('/billing') }}" style="display: inline-block; padding: 14px 32px; color: #0F0F0F; font-size: 15px; font-weight: 600; text-decoration: none;">
                                            View Invoice →
                                        </a>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="background: #FAFAF8; border-top: 1px solid #E5E2DC; padding: 24px 40px; text-align: center;">
                            <div style="font-size: 12px; color: #6B6B6B;">
                                Verbena · Built in Pakistan. Serving the world.
                            </div>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>