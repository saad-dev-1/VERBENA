<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>Invoice {{ $invoice->invoice_number }}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
            background: #FAFAF8;
            color: #0F0F0F;
            padding: 40px;
            line-height: 1.5;
        }
        .container { max-width: 800px; margin: 0 auto; background: white; padding: 60px; border: 1px solid #E5E2DC; }
        .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 60px; padding-bottom: 30px; border-bottom: 2px solid #1A1A1A; }
        .brand { font-family: Georgia, serif; font-size: 32px; display: flex; align-items: center; gap: 10px; }
        .brand-sub { font-size: 11px; letter-spacing: 3px; text-transform: uppercase; color: #B8925A; margin-top: 4px; }
        .invoice-title { text-align: right; }
        .invoice-title h1 { font-family: Georgia, serif; font-size: 40px; line-height: 1; }
        .invoice-title .num { font-family: monospace; font-size: 14px; color: #6B6B6B; margin-top: 8px; }
        .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 60px; }
        .meta-block .label { font-size: 11px; letter-spacing: 3px; text-transform: uppercase; color: #6B6B6B; margin-bottom: 8px; }
        .meta-block .value { font-size: 15px; line-height: 1.6; }
        .meta-block .value strong { font-weight: 600; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 40px; }
        thead th { text-align: left; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #6B6B6B; padding: 12px 0; border-bottom: 1px solid #E5E2DC; }
        thead th.right { text-align: right; }
        tbody td { padding: 20px 0; border-bottom: 1px solid #E5E2DC; }
        tbody td.right { text-align: right; font-family: monospace; }
        tbody td .desc { font-size: 15px; }
        tbody td .sub { font-size: 13px; color: #6B6B6B; margin-top: 4px; }
        .total-row { display: flex; justify-content: flex-end; margin-top: 20px; }
        .total-box { min-width: 300px; }
        .total-line { display: flex; justify-content: space-between; padding: 8px 0; font-size: 15px; }
        .total-line.final { border-top: 2px solid #1A1A1A; margin-top: 12px; padding-top: 16px; font-size: 20px; font-weight: 600; }
        .total-line.final .amount { font-family: Georgia, serif; font-size: 28px; }
        .status-badge { display: inline-block; padding: 4px 12px; border-radius: 4px; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; font-weight: 600; }
        .status-paid { background: #DCFCE7; color: #166534; }
        .status-unpaid { background: #FEF3C7; color: #92400E; }
        .footer { margin-top: 60px; padding-top: 30px; border-top: 1px solid #E5E2DC; text-align: center; font-size: 12px; color: #6B6B6B; }
        .footer .powered { margin-top: 8px; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #B8925A; }
        @media print {
            body { background: white; padding: 0; }
            .container { border: none; padding: 0; max-width: 100%; }
        }
    </style>
</head>
<body>
    <div class="container">
        <!-- Header -->
        <div class="header">
            <div>
                <div class="brand"><svg viewBox="0 0 32 32" width="34" height="34" aria-hidden="true"><path d="M16 27.5C11 22 7.5 14 6 5.5c5.5 3.5 8.5 10.5 10 22Z" fill="#1A1A1A"/><path d="M16 27.5c5-5.5 8.5-13.5 10-22-5.5 3.5-8.5 10.5-10 22Z" fill="#1A1A1A"/><g fill="#B8925A"><circle cx="16" cy="7.2" r="1.8"/><circle cx="13.6" cy="10.4" r="1.8"/><circle cx="18.4" cy="10.4" r="1.8"/><circle cx="16" cy="13.6" r="1.8"/></g></svg>Verbena</div>
                <div class="brand-sub">AI-Native Content Studio</div>
            </div>
            <div class="invoice-title">
                <h1>Invoice</h1>
                <div class="num">{{ $invoice->invoice_number }}</div>
            </div>
        </div>

        <!-- Meta -->
        <div class="meta">
            <div class="meta-block">
                <div class="label">Billed To</div>
                <div class="value">
                    <strong>{{ $client->company_name }}</strong><br>
                    {{ $user->name }}<br>
                    {{ $user->email }}
                    @if($client->website)
                        <br>{{ $client->website }}
                    @endif
                </div>
            </div>
            <div class="meta-block">
                <div class="label">Invoice Details</div>
                <div class="value">
                    <strong>Issued:</strong> {{ $invoice->issued_at->format('F j, Y') }}<br>
                    @if($invoice->paid_at)
                        <strong>Paid:</strong> {{ $invoice->paid_at->format('F j, Y') }}<br>
                    @endif
                    <strong>Status:</strong>
                    <span class="status-badge {{ $invoice->status === 'paid' ? 'status-paid' : 'status-unpaid' }}">
                        {{ $invoice->status }}
                    </span>
                </div>
            </div>
        </div>

        <!-- Line Items -->
        <table>
            <thead>
                <tr>
                    <th>Description</th>
                    <th class="right">Amount</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>
                        <div class="desc">Verbena Content Subscription</div>
                        <div class="sub">Monthly retainer — {{ ucfirst($subscription->plan ?? 'growth') }} plan</div>
                    </td>
                    <td class="right">${{ number_format($invoice->amount, 2) }}</td>
                </tr>
            </tbody>
        </table>

        <!-- Total -->
        <div class="total-row">
            <div class="total-box">
                <div class="total-line">
                    <span>Subtotal</span>
                    <span>${{ number_format($invoice->amount, 2) }}</span>
                </div>
                <div class="total-line">
                    <span>Tax</span>
                    <span>$0.00</span>
                </div>
                <div class="total-line final">
                    <span>Total</span>
                    <span class="amount">${{ number_format($invoice->amount, 2) }}</span>
                </div>
            </div>
        </div>

        <!-- Footer -->
        <div class="footer">
            <div>Thank you for your business.</div>
            <div>Questions? Contact us at <strong>{{ config('verbena.contact_email') }}</strong></div>
            <div class="powered">Verbena · Built in Pakistan. Serving the world.</div>
        </div>
    </div>

    <script nonce="{{ Vite::cspNonce() }}">
        // Auto-trigger print dialog
        window.onload = function() {
            setTimeout(function() { window.print(); }, 300);
        };
    </script>
</body>
</html>