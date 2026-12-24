<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Verbena — Client Report — {{ $generatedAt->format('M j, Y') }}</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'Inter', sans-serif;
            background: #FAFAF8;
            color: #0F0F0F;
            padding: 40px 20px;
            line-height: 1.6;
            font-size: 14px;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
        }

        .container {
            max-width: 1000px;
            margin: 0 auto;
            background: #FFFFFF;
            padding: 60px;
            border: 1px solid #E5E2DC;
        }

        /* ============================================
           HEADER
           ============================================ */
        .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            padding-bottom: 32px;
            margin-bottom: 40px;
            border-bottom: 2px solid #1A1A1A;
        }

        .brand-block {
            display: flex;
            flex-direction: column;
        }

        .brand {
            font-family: 'Instrument Serif', Georgia, serif;
            font-size: 36px;
            color: #0F0F0F;
            letter-spacing: -0.02em;
            line-height: 1;
            display: inline-flex;
            align-items: center;
            gap: 10px;
        }

        .brand-dot {
            display: inline-block;
            width: 6px;
            height: 6px;
            background: #B8925A;
            border-radius: 50%;
            margin-bottom: 6px;
        }

        .brand-tagline {
            font-family: 'JetBrains Mono', monospace;
            font-size: 10px;
            letter-spacing: 3px;
            text-transform: uppercase;
            color: #B8925A;
            margin-top: 8px;
            font-weight: 500;
        }

        .report-meta {
            text-align: right;
        }

        .report-label {
            font-family: 'JetBrains Mono', monospace;
            font-size: 10px;
            letter-spacing: 3px;
            text-transform: uppercase;
            color: #6E6A63;
            margin-bottom: 8px;
            font-weight: 500;
        }

        .report-title {
            font-family: 'Instrument Serif', Georgia, serif;
            font-size: 32px;
            color: #0F0F0F;
            line-height: 1;
            margin-bottom: 12px;
        }

        .report-date {
            font-family: 'JetBrains Mono', monospace;
            font-size: 11px;
            color: #6E6A63;
        }

        /* ============================================
           SUMMARY METRICS
           ============================================ */
        .summary-section {
            margin-bottom: 48px;
        }

        .section-label {
            font-family: 'JetBrains Mono', monospace;
            font-size: 10px;
            letter-spacing: 3px;
            text-transform: uppercase;
            color: #B8925A;
            margin-bottom: 20px;
            font-weight: 500;
        }

        .metrics-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 1px;
            background: #E5E2DC;
            border: 1px solid #E5E2DC;
        }

        .metric {
            background: #FFFFFF;
            padding: 24px 20px;
        }

        .metric-label {
            font-family: 'JetBrains Mono', monospace;
            font-size: 10px;
            letter-spacing: 2px;
            text-transform: uppercase;
            color: #6E6A63;
            margin-bottom: 12px;
            font-weight: 500;
        }

        .metric-value {
            font-family: 'Instrument Serif', Georgia, serif;
            font-size: 32px;
            color: #0F0F0F;
            line-height: 1;
            letter-spacing: -0.02em;
        }

        /* ============================================
           CLIENT TABLE
           ============================================ */
        .table-section {
            margin-bottom: 48px;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            font-size: 13px;
        }

        thead th {
            font-family: 'JetBrains Mono', monospace;
            font-size: 10px;
            letter-spacing: 1.5px;
            text-transform: uppercase;
            color: #6E6A63;
            text-align: left;
            padding: 12px 10px;
            border-bottom: 2px solid #1A1A1A;
            font-weight: 500;
            white-space: nowrap;
        }

        thead th.text-right {
            text-align: right;
        }

        tbody td {
            padding: 16px 10px;
            border-bottom: 1px solid #E5E2DC;
            vertical-align: top;
        }

        .id-cell {
            font-family: 'JetBrains Mono', monospace;
            font-size: 11px;
            color: #B8925A;
            font-weight: 500;
        }

        .company-cell {
            font-weight: 600;
            color: #0F0F0F;
            margin-bottom: 2px;
        }

        .email-cell {
            font-size: 11px;
            color: #6E6A63;
        }

        .plan-cell {
            font-weight: 500;
            color: #0F0F0F;
            text-transform: capitalize;
        }

        .price-cell {
            font-family: 'JetBrains Mono', monospace;
            font-size: 12px;
            color: #0F0F0F;
        }

        .status-badge {
            display: inline-block;
            font-family: 'JetBrains Mono', monospace;
            font-size: 10px;
            letter-spacing: 1px;
            text-transform: uppercase;
            padding: 3px 8px;
            border-radius: 3px;
            font-weight: 500;
        }

        .status-active {
            background: #DCFCE7;
            color: #166534;
        }

        .status-suspended {
            background: #FEE2E2;
            color: #991B1B;
        }

        .text-right {
            text-align: right;
        }

        .money-cell {
            font-family: 'JetBrains Mono', monospace;
            font-size: 12px;
            font-weight: 500;
        }

        .money-positive {
            color: #166534;
        }

        .money-muted {
            color: #6E6A63;
        }

        /* ============================================
           FOOTER
           ============================================ */
        .footer {
            margin-top: 60px;
            padding-top: 32px;
            border-top: 1px solid #E5E2DC;
            text-align: center;
        }

        .footer-divider {
            width: 40px;
            height: 1px;
            background: #B8925A;
            margin: 0 auto 20px;
        }

        .footer-text {
            font-size: 12px;
            color: #6E6A63;
            margin-bottom: 6px;
        }

        .footer-brand {
            font-family: 'JetBrains Mono', monospace;
            font-size: 10px;
            letter-spacing: 2px;
            text-transform: uppercase;
            color: #B8925A;
            margin-top: 12px;
        }

        /* ============================================
           PRINT STYLES
           ============================================ */
        @media print {
            body {
                background: #FFFFFF;
                padding: 0;
                font-size: 11pt;
            }

            .container {
                border: none;
                padding: 0;
                max-width: 100%;
            }

            @page {
                margin: 1.5cm;
                size: A4;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <!-- Header -->
        <div class="header">
            <div class="brand-block">
                <div class="brand">
                    <svg viewBox="0 0 32 32" width="38" height="38" aria-hidden="true"><path d="M16 27.5C11 22 7.5 14 6 5.5c5.5 3.5 8.5 10.5 10 22Z" fill="#1A1A1A"/><path d="M16 27.5c5-5.5 8.5-13.5 10-22-5.5 3.5-8.5 10.5-10 22Z" fill="#1A1A1A"/><g fill="#B8925A"><circle cx="16" cy="7.2" r="1.8"/><circle cx="13.6" cy="10.4" r="1.8"/><circle cx="18.4" cy="10.4" r="1.8"/><circle cx="16" cy="13.6" r="1.8"/></g></svg>
                    Verbena
                </div>
                <div class="brand-tagline">AI-Native Content Studio</div>
            </div>
            <div class="report-meta">
                <div class="report-label">Client Report</div>
                <div class="report-title">{{ $generatedAt->format('F j, Y') }}</div>
                <div class="report-date">{{ $generatedAt->format('g:i A') }} PKT</div>
            </div>
        </div>

        <!-- Summary Metrics -->
        <div class="summary-section">
            <div class="section-label">Summary</div>
            <div class="metrics-grid">
                <div class="metric">
                    <div class="metric-label">Active Clients</div>
                    <div class="metric-value">{{ $activeCount }}</div>
                </div>
                <div class="metric">
                    <div class="metric-label">Suspended</div>
                    <div class="metric-value">{{ $suspendedCount }}</div>
                </div>
                <div class="metric">
                    <div class="metric-label">MRR</div>
                    <div class="metric-value">Rs {{ number_format($mrr) }}</div>
                </div>
                <div class="metric">
                    <div class="metric-label">Total Revenue</div>
                    <div class="metric-value">Rs {{ number_format((int) $totalRevenue) }}</div>
                </div>
            </div>
        </div>

        <!-- Client Details -->
        <div class="table-section">
            <div class="section-label">Client Details — {{ $clients->count() }} Total</div>
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Company</th>
                        <th>Industry</th>
                        <th>Plan</th>
                        <th class="text-right">Monthly</th>
                        <th>Status</th>
                        <th class="text-right">Content</th>
                        <th class="text-right">Total Paid</th>
                        <th>Signup</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse($clients as $client)
                        <tr>
                            <td class="id-cell">#{{ str_pad($client['id'], 4, '0', STR_PAD_LEFT) }}</td>
                            <td>
                                <div class="company-cell">{{ $client['company_name'] }}</div>
                                <div class="email-cell">{{ $client['user_email'] }}</div>
                            </td>
                            <td>{{ $client['industry'] }}</td>
                            <td class="plan-cell">{{ $client['plan'] }}</td>
                            <td class="text-right price-cell">
                                @if($client['price'] > 0)
                                    Rs {{ number_format($client['price']) }}
                                @else
                                    —
                                @endif
                            </td>
                            <td>
                                <span class="status-badge status-{{ $client['status'] }}">
                                    {{ $client['status'] }}
                                </span>
                            </td>
                            <td class="text-right money-cell">{{ $client['content_count'] }}</td>
                            <td class="text-right money-cell {{ $client['total_paid'] > 0 ? 'money-positive' : 'money-muted' }}">
                                Rs {{ number_format($client['total_paid']) }}
                            </td>
                            <td class="email-cell">{{ $client['created_at']->format('M j, Y') }}</td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="9" style="text-align: center; padding: 40px; color: #6E6A63;">
                                No clients found.
                            </td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>

        <!-- Footer -->
        <div class="footer">
            <div class="footer-divider"></div>
            <div class="footer-text">Report generated by Verbena Admin Panel</div>
            <div class="footer-text">{{ config('verbena.contact_email') }}</div>
            <div class="footer-brand">Built in Pakistan · Serving the World</div>
        </div>
    </div>

    <!-- Auto-print trigger -->
    <script nonce="{{ Vite::cspNonce() }}">
        window.addEventListener('load', function () {
            setTimeout(function () {
                window.print();
            }, 600);
        });
    </script>
</body>
</html>