<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Content Ready</title>
</head>
<body style="margin: 0; padding: 0; background: #FAFAF8; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background: #FAFAF8; padding: 40px 20px;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="background: #FFFFFF; border: 1px solid #E5E2DC; border-radius: 8px; overflow: hidden;">
                    <!-- Header -->
                    <tr>
                        <td style="background: #1A1A1A; padding: 32px 40px;">
                            <div style="font-family: Georgia, serif; font-size: 28px; color: #F5F1EA;"><img src="{{ url('/images/brand/mark-on-dark.png') }}" width="28" height="28" alt="" style="vertical-align: -5px; margin-right: 8px; border: 0;">Verbena</div>
                            <div style="font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #B8925A; margin-top: 4px;">
                                AI-Native Content Studio
                            </div>
                        </td>
                    </tr>

                    <!-- Body -->
                    <tr>
                        <td style="padding: 40px;">
                            <div style="font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #B8925A; margin-bottom: 12px;">
                                Content Ready
                            </div>
                            <h1 style="font-family: Georgia, serif; font-size: 32px; color: #0F0F0F; margin: 0 0 16px; line-height: 1.2;">
                                Your content is ready.
                            </h1>
                            <p style="font-size: 16px; color: #6B6B6B; line-height: 1.6; margin: 0 0 24px;">
                                We just finished generating a new piece of content for you. It's ready for your review.
                            </p>

                            <!-- Content Card -->
                            <div style="background: #FAFAF8; border: 1px solid #E5E2DC; border-radius: 6px; padding: 20px; margin-bottom: 24px;">
                                <div style="font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #6B6B6B; margin-bottom: 8px;">
                                    {{ ucfirst($contentPiece->type) }}
                                </div>
                                <div style="font-size: 18px; color: #0F0F0F; font-weight: 500; margin-bottom: 8px;">
                                    {{ $contentPiece->title }}
                                </div>
                                <div style="font-size: 13px; color: #6B6B6B;">
                                    {{ $contentPiece->word_count }} words · Generated just now
                                </div>
                            </div>

                            <!-- CTA Button -->
                            <table cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="background: #B8925A; border-radius: 4px;">
                                        <a href="{{ url('/content/' . $contentPiece->id) }}" style="display: inline-block; padding: 14px 32px; color: #0F0F0F; font-size: 15px; font-weight: 600; text-decoration: none;">
                                            Review Content →
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <p style="font-size: 14px; color: #6B6B6B; line-height: 1.6; margin: 32px 0 0;">
                                Approve it, request changes, or download it as PDF — all from your dashboard.
                            </p>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="background: #FAFAF8; border-top: 1px solid #E5E2DC; padding: 24px 40px; text-align: center;">
                            <div style="font-size: 12px; color: #6B6B6B;">
                                Verbena · Built in Pakistan. Serving the world.
                            </div>
                            <div style="font-size: 11px; color: #999; margin-top: 8px;">
                                You're receiving this because you requested content on Verbena.
                            </div>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>