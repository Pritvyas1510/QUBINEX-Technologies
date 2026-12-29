import nodemailer, { type Transporter } from 'nodemailer';

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Explicitly select HTTP email for Workers (Resend), while keeping SMTP for local Node.
export function getMailerMode(): 'smtp' | 'resend' | 'unconfigured' {
  const configured = process.env.EMAIL_PROVIDER?.trim().toLowerCase();
  if (configured === 'resend' || (!configured && process.env.RESEND_API_KEY?.trim())) {
    return process.env.RESEND_API_KEY?.trim() && (process.env.EMAIL_FROM?.trim() || process.env.SMTP_FROM?.trim())
      ? 'resend' : 'unconfigured';
  }
  const port = Number(process.env.SMTP_PORT || '587');
  return (!configured || configured === 'smtp') &&
    process.env.SMTP_HOST?.trim() && process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim() &&
    Number.isInteger(port) && port > 0 && port <= 65535
    ? 'smtp' : 'unconfigured';
}

export function isMailerConfigured(): boolean {
  return getMailerMode() !== 'unconfigured';
}

function getTransporter(): Transporter {
  const port = Number(process.env.SMTP_PORT || '587');
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST!.trim(),
    port,
    secure: port === 465,
    requireTLS: port === 587,
    auth: { user: process.env.SMTP_USER!.trim(), pass: process.env.SMTP_PASS!.trim() },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });
}

function getFromAddress(): string {
  return process.env.EMAIL_FROM?.trim() || process.env.SMTP_FROM?.trim() ||
    `QUBINEX Technologies <${process.env.SMTP_USER?.trim() || 'qubinextechnologies@gmail.com'}>`;
}

function renderEmailShell(title: string, bodyHtml: string): string {
  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background-color:#F2F3FE;font-family:Arial,Helvetica,sans-serif;color:#191B23;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#FFFFFF;border:1px solid #C3C6D7;border-radius:12px;overflow:hidden;">
            <tr>
              <td style="background:#061438;padding:24px 28px;">
                <span style="font-size:20px;font-weight:700;letter-spacing:0.04em;color:#FFFFFF;">QUBINEX Technologies</span>
                <span style="display:block;font-size:12px;letter-spacing:0.08em;color:#B2C5FF;margin-top:4px;">Custom Software Engineering &amp; Digital Products</span>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;">
                <h1 style="margin:0 0 14px;font-size:20px;line-height:26px;color:#061438;">${escapeHtml(title)}</h1>
                ${bodyHtml}
              </td>
            </tr>
            <tr>
              <td style="background:#F2F3FE;padding:16px 28px;border-top:1px solid #E1E2ED;font-size:12px;color:#424654;">
                This is an automated message from QUBINEX Technologies (qubinextechnologies@gmail.com).
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

async function sendMailSafe(params: {
  to: string;
  subject: string;
  text: string;
  html: string;
}): Promise<boolean> {
  const mode = getMailerMode();
  if (mode === 'unconfigured') return false;
  try {
    const message = { from: getFromAddress(), ...params };
    if (mode === 'resend') {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY!.trim()}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...message, to: [message.to] }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!response.ok) {
        console.warn('Email provider rejected request (HTTP %d)', response.status);
        return false;
      }
      const result = await response.json() as { id?: string };
      return Boolean(result.id);
    }
    const result = await getTransporter().sendMail(message);
    return Array.isArray(result.accepted) && result.accepted.length > 0;
  } catch (error: unknown) {
    // Log diagnostic metadata only. Never log credentials or raw provider errors.
    const err = error && typeof error === 'object'
      ? error as { code?: unknown; responseCode?: unknown; message?: unknown }
      : {};
    const message = typeof err.message === 'string' ? err.message : '';
    const code = typeof err.code === 'string' && /^[A-Z0-9_]{1,32}$/.test(err.code)
      ? err.code : 'UNKNOWN';
    const responseCode = typeof err.responseCode === 'number' && Number.isInteger(err.responseCode)
      ? err.responseCode : null;

    console.error('Email delivery failed:', {
      provider: mode,
      code,
      responseCode,
      category: /not implemented|not supported|unsupported/i.test(message)
        ? 'Unsupported runtime feature'
        : /timeout|timed out/i.test(message)
          ? 'Connection timeout'
          : /auth|credentials/i.test(message)
            ? 'Authentication'
            : /tls|ssl|certificate/i.test(message)
              ? 'TLS'
              : 'Other connection/provider error',
    });
    return false;
  }
}

export async function sendOtpEmail(params: {
  to: string;
  code: string;
  expiresInMinutes?: number;
}): Promise<boolean> {
  const ttl = params.expiresInMinutes ?? 10;
  const subject = `${params.code} is your QUBINEX Technologies verification code`;
  const text = `Your QUBINEX Technologies career application verification code is: ${params.code}\n\nThis code expires in ${ttl} minutes. If you did not request this code, you can safely ignore this email.\n\nBest regards,\nQUBINEX Technologies`;
  const html = renderEmailShell(
    'Verify your email address',
    `<p style="margin:0 0 16px;font-size:15px;line-height:24px;">Use the one-time verification code below to confirm your email address and submit your career application at <strong>QUBINEX Technologies</strong>:</p>
     <div style="margin:0 0 18px;padding:18px;background:#F2F3FE;border:1px solid #C3C6D7;border-radius:10px;text-align:center;">
       <span style="font-family:Consolas,Monaco,monospace;font-size:32px;font-weight:700;letter-spacing:0.28em;color:#061438;">${escapeHtml(params.code)}</span>
     </div>
     <p style="margin:0;font-size:13px;line-height:20px;color:#424654;">This code expires in <strong>${ttl} minutes</strong>. Never share it with anyone. If you did not request this code, you can safely ignore this email.</p>`
  );
  return sendMailSafe({ to: params.to, subject, text, html });
}

export async function sendContactReplyEmail(params: {
  to: string;
  name: string;
  topic: string;
}): Promise<boolean> {
  const subject = 'We received your message — QUBINEX Technologies';
  const text = `Hi ${params.name},\n\nThank you for contacting QUBINEX Technologies regarding "${params.topic}". Our software team has received your inquiry and will connect with you shortly.\n\nBest regards,\nQUBINEX Technologies Team`;
  const html = renderEmailShell(
    'Thanks for reaching out',
    `<p style="margin:0 0 12px;font-size:15px;line-height:24px;">Hi ${escapeHtml(params.name)},</p>
     <p style="margin:0;font-size:15px;line-height:24px;">Thank you for contacting <strong>QUBINEX Technologies</strong> regarding <strong>${escapeHtml(params.topic)}</strong>. We have received your message and our software team will connect with you shortly.</p>`
  );
  return sendMailSafe({ to: params.to, subject, text, html });
}

export async function sendQuoteReplyEmail(params: {
  to: string;
  name: string;
  serviceCategory: string;
  timeline: string;
  country?: string;
  currency?: string;
  budgetRange?: string;
}): Promise<boolean> {
  const subject = 'Your quotation request is received — QUBINEX Technologies';
  const details = [
    params.country && `Country / Region: ${params.country}`,
    params.currency && `Currency: ${params.currency}`,
    params.budgetRange && `Estimated budget: ${params.budgetRange}`,
  ].filter((value): value is string => Boolean(value));
  const text = `Hi ${params.name},\n\nThank you for requesting a software project quotation for "${params.serviceCategory}" (Timeline: ${params.timeline}). Our engineering team is reviewing your requirements and will connect with you shortly.${details.length ? "\n\n" + details.join("\n") : ""}\n\nBest regards,\nQUBINEX Technologies Team`;
  const html = renderEmailShell(
    'Quotation request received',
    `<p style="margin:0 0 12px;font-size:15px;line-height:24px;">Hi ${escapeHtml(params.name)},</p>
     <p style="margin:0;font-size:15px;line-height:24px;">Thank you for requesting a quotation from <strong>QUBINEX Technologies</strong> for <strong>${escapeHtml(params.serviceCategory)}</strong> (target timeline: ${escapeHtml(params.timeline)}). Our engineering team is reviewing your requirements and will connect with you shortly with next steps.</p>${details.map((detail) => `<p style="margin:8px 0 0;font-size:15px;line-height:24px;">${escapeHtml(detail)}</p>`).join('')}`
  );
  return sendMailSafe({ to: params.to, subject, text, html });
}

export async function sendApplicationReplyEmail(params: {
  to: string;
  fullName: string;
  jobTitle: string;
}): Promise<boolean> {
  const subject = `Application received: ${params.jobTitle} — QUBINEX Technologies`;
  const text = `Hi ${params.fullName},\n\nThank you for applying for "${params.jobTitle}" at QUBINEX Technologies. We have safely received your application, resume, and signature. Our hiring team will review your profile and connect with you shortly.\n\nBest regards,\nQUBINEX Technologies Hiring Team`;
  const html = renderEmailShell(
    'Application received',
    `<p style="margin:0 0 12px;font-size:15px;line-height:24px;">Hi ${escapeHtml(params.fullName)},</p>
     <p style="margin:0;font-size:15px;line-height:24px;">Thank you for applying for <strong>${escapeHtml(params.jobTitle)}</strong> at <strong>QUBINEX Technologies</strong>. We have securely received your verified email, resume, profile links, and signed application. Our hiring team will review your profile and connect with you shortly.</p>`
  );
  return sendMailSafe({ to: params.to, subject, text, html });
}


// Optional business inbox notification, in addition to the visitor confirmation.
// Only the configured business address is used as a notification recipient.
export async function sendLeadNotification(kind: 'Consultation / contact' | 'Quotation', fields: Record<string, string>): Promise<boolean | null> {
  const to = process.env.LEADS_NOTIFY_TO?.trim();
  if (!to) return null;
  const subject = `New ${kind} request — QUBINEX Technologies`;
  const text = Object.entries(fields).map(([key, value]) => `${key}: ${value}`).join('\n');
  const html = renderEmailShell(subject, Object.entries(fields).map(([key, value]) =>
    `<p><strong>${escapeHtml(key)}:</strong> ${escapeHtml(value).replace(/\n/g, '<br>')}</p>`).join(''));
  return sendMailSafe({ to, subject, text, html });
}
