<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>New Contact Message</title>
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
                                New Contact Message
                            </div>
                        </td>
                    </tr>

                    <tr>
                        <td style="padding: 40px;">
                            <h1 style="font-family: Georgia, serif; font-size: 26px; color: #0F0F0F; margin: 0 0 24px; line-height: 1.2;">
                                {{ $contactMessage->name }} sent you a message.
                            </h1>

                            <div style="background: #FAFAF8; border: 1px solid #E5E2DC; border-radius: 6px; padding: 20px; margin-bottom: 24px;">
                                <table width="100%" cellpadding="0" cellspacing="0">
                                    <tr>
                                        <td style="font-size: 13px; color: #6B6B6B; padding: 6px 0; width: 100px;">Name</td>
                                        <td style="font-size: 13px; color: #0F0F0F; font-weight: 600;">{{ $contactMessage->name }}</td>
                                    </tr>
                                    <tr>
                                        <td style="font-size: 13px; color: #6B6B6B; padding: 6px 0;">Email</td>
                                        <td style="font-size: 13px; color: #0F0F0F;">
                                            <a href="mailto:{{ $contactMessage->email }}" style="color: #B8925A; text-decoration: none;">
                                                {{ $contactMessage->email }}
                                            </a>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style="font-size: 13px; color: #6B6B6B; padding: 6px 0;">Received</td>
                                        <td style="font-size: 13px; color: #0F0F0F;">{{ $contactMessage->created_at->format('F j, Y · g:i A') }}</td>
                                    </tr>
                                    @if($contactMessage->ip_address)
                                    <tr>
                                        <td style="font-size: 13px; color: #6B6B6B; padding: 6px 0;">IP</td>
                                        <td style="font-size: 13px; color: #6B6B6B; font-family: monospace;">{{ $contactMessage->ip_address }}</td>
                                    </tr>
                                    @endif
                                </table>
                            </div>

                            <div style="font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #B8925A; margin-bottom: 12px; font-weight: 600;">
                                Message
                            </div>
                            <div style="background: #FAFAF8; border-left: 3px solid #B8925A; padding: 16px; margin-bottom: 24px;">
                                <p style="font-size: 15px; color: #0F0F0F; line-height: 1.6; margin: 0; white-space: pre-wrap;">{{ $contactMessage->message }}</p>
                            </div>

                            <table cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="background: #B8925A; border-radius: 4px;">
                                        <a href="mailto:{{ $contactMessage->email }}?subject=Re: Your message to Verbena" style="display: inline-block; padding: 14px 32px; color: #0F0F0F; font-size: 15px; font-weight: 600; text-decoration: none;">
                                            Reply via Email
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <p style="font-size: 13px; color: #6B6B6B; margin: 24px 0 0;">
                                Or view this message in your <a href="{{ url('/admin/messages') }}" style="color: #B8925A;">admin panel</a>.
                            </p>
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