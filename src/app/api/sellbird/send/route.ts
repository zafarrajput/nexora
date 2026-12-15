import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const to = String(body?.to || '').trim().toLowerCase();
    const subject = String(body?.subject || '').trim();
    const message = String(body?.body || '').trim();
    const replyTo = String(body?.replyTo || '').trim().toLowerCase();

    if (!to || !to.includes('@') || !subject || !message) {
      return NextResponse.json(
        { ok: false, error: 'Verified recipient email, subject, and message are required.' },
        { status: 400 }
      );
    }

    const resendKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.OUTREACH_FROM_EMAIL || 'NEXORA Outreach <onboarding@resend.dev>';

    if (resendKey) {
      const payload: Record<string, unknown> = {
        from: fromEmail,
        to: [to],
        subject,
        text: message,
      };
      if (replyTo && replyTo.includes('@')) {
        payload.reply_to = replyTo;
      }
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return NextResponse.json(
          { ok: false, error: data?.message || 'Email provider rejected the message.' },
          { status: 502 }
        );
      }
      return NextResponse.json({ ok: true, mode: 'resend', id: data?.id || null });
    }

    const mailtoUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
    return NextResponse.json({ ok: true, mode: 'mailto', mailtoUrl });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Failed to dispatch outreach email.' },
      { status: 500 }
    );
  }
}
