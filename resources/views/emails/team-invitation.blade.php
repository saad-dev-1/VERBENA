<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Team Invitation</title>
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
                                Team Invitation
                            </div>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 40px;">
                            <h1 style="font-family: Georgia, serif; font-size: 28px; color: #0F0F0F; margin: 0 0 16px; line-height: 1.2;">
                                You're invited to join a team.
                            </h1>
                            <p style="font-size: 16px; color: #6B6B6B; line-height: 1.6; margin: 0 0 24px;">
                                <strong style="color: #0F0F0F;">{{ $client->company_name }}</strong> has invited you to join their content team on Verbena as a <strong style="color: #0F0F0F;">{{ ucfirst($invitation->role) }}</strong>.
                            </p>

                            <div style="background: #FAFAF8; border: 1px solid #E5E2DC; border-radius: 6px; padding: 20px; margin-bottom: 24px;">
                                <div style="font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #B8925A; margin-bottom: 12px; font-weight: 600;">
                                    Your Role
                                </div>
                                <table width="100%" cellpadding="0" cellspacing="0">
                                    <tr>
                                        <td style="font-size: 13px; color: #6B6B6B; padding: 6px 0;">Role</td>
                                        <td style="font-size: 13px; color: #0F0F0F; text-align: right; font-weight: 600;">{{ ucfirst($invitation->role) }}</td>
                                    </tr>
                                    <tr>
                                        <td style="font-size: 13px; color: #6B6B6B; padding: 6px 0;">Company</td>
                                        <td style="font-size: 13px; color: #0F0F0F; text-align: right;">{{ $client->company_name }}</td>
                                    </tr>
                                </table>
                            </div>

                            <div style="font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #B8925A; margin-bottom: 12px; font-weight: 600;">
                                What you can do
                            </div>
                            <ul style="list-style: none; padding: 0; margin: 0 0 24px;">
                                @if($invitation->role === 'admin')
                                    <li style="font-size: 14px; color: #0F0F0F; padding: 6px 0;">✓ Create, edit, and approve content</li>
                                    <li style="font-size: 14px; color: #0F0F0F; padding: 6px 0;">✓ Invite and manage team members</li>
                                    <li style="font-size: 14px; color: #0F0F0F; padding: 6px 0;">✓ Access billing and invoices</li>
                                @elseif($invitation->role === 'editor')
                                    <li style="font-size: 14px; color: #0F0F0F; padding: 6px 0;">✓ Create and edit content</li>
                                    <li style="font-size: 14px; color: #0F0F0F; padding: 6px 0;">✓ View reports and analytics</li>
                                @else
                                    <li style="font-size: 14px; color: #0F0F0F; padding: 6px 0;">✓ View content and reports</li>
                                    <li style="font-size: 14px; color: #0F0F0F; padding: 6px 0;">✓ Read-only access</li>
                                @endif
                            </ul>

                            <table cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="background: #B8925A; border-radius: 4px;">
                                        <a href="{{ $acceptUrl }}" style="display: inline-block; padding: 14px 32px; color: #0F0F0F; font-size: 15px; font-weight: 600; text-decoration: none;">
                                            Accept Invitation
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <p style="font-size: 13px; color: #999; margin: 32px 0 0;">
                                This invitation expires in 7 days. If you didn't expect this, you can safely ignore this email.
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