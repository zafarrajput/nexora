import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const to = String(body?.to || '').trim();
    const subject = String(body?.subject || '').trim();
    const message = String(body?.body || '').trim();

    if (!to || !to.includes('@') || !subject || !message) {
      return NextResponse.json(
        { ok: false, error: 'Recipient email, subject, and message are required.' },
        { status: 400 }
      );
    }

    const resendKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.OUTREACH_FROM_EMAIL || 'NEXORA Outreach <onboarding@resend.dev>';

    if (resendKey) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [to],
          subject,
          text: message,
        }),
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

    const mailtoUrl = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
    return NextResponse.json({ ok: true, mode: 'mailto', mailtoUrl });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Failed to dispatch outreach email.' },
      { status: 500 }
    );
  }
}
