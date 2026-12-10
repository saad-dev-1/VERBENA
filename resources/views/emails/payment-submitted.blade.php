<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>New Payment Submission</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #FAFAF8; margin: 0; padding: 32px 16px; color: #0F0F0F;">
    <div style="max-width: 560px; margin: 0 auto; background: #FFFFFF; border: 1px solid #E5E2DC; border-radius: 8px; overflow: hidden;">
        <div style="background: #141414; padding: 24px 32px; color: #F5F1EA;">
            <div style="font-family: Georgia, serif; font-size: 24px;"><img src="{{ url('/images/brand/mark-on-dark.png') }}" width="28" height="28" alt="" style="vertical-align: -5px; margin-right: 8px; border: 0;">Verbena</div>
            <div style="font-size: 11px; letter-spacing: 3px; text-transform: uppercase; color: #B8925A; margin-top: 4px;">Admin Notification</div>
        </div>

        <div style="padding: 32px;">
            <h1 style="font-family: Georgia, serif; font-size: 22px; margin: 0 0 16px 0;">New payment submission</h1>

            <p style="line-height: 1.6; color: #0F0F0F;">
                <strong>{{ $client->company_name }}</strong> has submitted payment proof for review.
            </p>

            <table style="width: 100%; border-collapse: collapse; margin: 24px 0; font-size: 14px;">
                <tr>
                    <td style="padding: 8px 0; color: #6E6A63; width: 140px;">Invoice</td>
                    <td style="padding: 8px 0; font-family: monospace;">{{ $invoice?->invoice_number ?? 'N/A' }}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0; color: #6E6A63;">Amount</td>
                    <td style="padding: 8px 0; font-weight: 600;">${{ number_format($submission->amount, 2) }} {{ $submission->currency }}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0; color: #6E6A63;">Method</td>
                    <td style="padding: 8px 0;">{{ $submission->methodLabel() }}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0; color: #6E6A63;">Reference</td>
                    <td style="padding: 8px 0; font-family: monospace;">{{ $submission->reference_number ?? '—' }}</td>
                </tr>
                @if($submission->client_notes)
                <tr>
                    <td style="padding: 8px 0; color: #6E6A63; vertical-align: top;">Notes</td>
                    <td style="padding: 8px 0;">{{ $submission->client_notes }}</td>
                </tr>
                @endif
            </table>

            <a href="{{ $reviewUrl }}" style="display: inline-block; background: #B8925A; color: #141414; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500; font-size: 14px;">Review Submission</a>
        </div>

        <div style="padding: 16px 32px; background: #FAFAF8; border-top: 1px solid #E5E2DC; font-size: 12px; color: #6E6A63; text-align: center;">
            Verbena — Words that work.
        </div>
    </div>
</body>
</html>