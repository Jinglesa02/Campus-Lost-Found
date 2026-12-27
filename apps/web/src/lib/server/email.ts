import 'server-only';
import { Resend } from 'resend';

export interface NotificationEmailPayload {
  to: string;
  subject: string;
  heading: string;
  bodyText: string;
  actionLabel?: string;
  actionUrl?: string;
}

/**
 * Renders brand-palette HTML email without any private identifying details.
 */
export function buildBrandEmailHtml(payload: NotificationEmailPayload): string {
  const safeUrl = payload.actionUrl ?? '';
  const ctaBlock =
    payload.actionLabel && safeUrl
      ? `<p style="margin:24px 0 0"><a href="${safeUrl}" style="background:#243B53;color:#FFFFFF;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:600;display:inline-block;">${payload.actionLabel}</a></p>`
      : '';

  return `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:24px;background:#F7F9FC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#243B53;">
  <div style="max-width:540px;margin:0 auto;background:#FFFFFF;border:1px solid #E4EAF0;border-radius:14px;padding:28px;">
    <p style="margin:0 0 12px;font-size:13px;font-weight:600;color:#3C9D9B;letter-spacing:0.04em;text-transform:uppercase;">Campus Lost &amp; Found</p>
    <h1 style="margin:0 0 12px;font-size:20px;color:#243B53;">${payload.heading}</h1>
    <p style="margin:0;font-size:14px;line-height:1.6;color:#526A82;">${payload.bodyText}</p>
    ${ctaBlock}
    <hr style="border:none;border-top:1px solid #E4EAF0;margin:24px 0 16px;" />
    <p style="margin:0;font-size:12px;color:#627D98;">For your protection, private identifying details are never included in emails.</p>
  </div>
</body>
</html>`;
}

export async function sendNotificationEmail(
  payload: NotificationEmailPayload,
): Promise<{ sent: boolean; skipped?: boolean; reason?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM_ADDRESS;
  if (!apiKey || !from) {
    return { sent: false, skipped: true, reason: 'RESEND_API_KEY or EMAIL_FROM_ADDRESS missing' };
  }

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from,
    to: payload.to,
    subject: payload.subject,
    html: buildBrandEmailHtml(payload),
    text: `${payload.heading}\n\n${payload.bodyText}`,
  });

  if (error) {
    return { sent: false, reason: error.message };
  }
  return { sent: true };
}
