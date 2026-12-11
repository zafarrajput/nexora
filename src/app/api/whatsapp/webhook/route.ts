import { NextResponse } from 'next/server';
import {
  executeNexoraWhatsAppCommand,
  isPcOnline,
  normalizePhone,
  waBindings,
  waLogs,
} from '@/lib/whatsapp-bridge';

async function sendMetaWhatsAppReply(toPhone: string, text: string) {
  const token = process.env.WHATSAPP_CLOUD_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneNumberId) return false;

  const res = await fetch(`https://graph.facebook.com/v20.0/${phoneNumberId}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: toPhone,
      type: 'text',
      text: { body: text },
    }),
  });
  return res.ok;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');
  const expected = process.env.WHATSAPP_VERIFY_TOKEN || 'nexora-wa-verify';

  if (mode === 'subscribe' && token === expected) {
    return new Response(challenge || '', { status: 200 });
  }
  return NextResponse.json({ status: 'NEXORA WhatsApp Webhook Ready' });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));

  // Direct test simulator payload
  if (body?.simulator) {
    const phone = normalizePhone(String(body.phone || ''));
    const text = String(body.text || '').trim();
    const binding = waBindings.get(phone);

    if (!binding) {
      return NextResponse.json({
        ok: false,
        pcOnline: false,
        reply: 'WhatsApp number not linked. Open NEXORA -> WhatsApp Bridge on your PC and link your number with your email first.',
      });
    }

    const online = isPcOnline(binding);
    const reply = online
      ? executeNexoraWhatsAppCommand(text, binding.email)
      : `Linked PC (${binding.pcLabel}) for ${binding.email} is currently OFFLINE. Turn on your PC and keep NEXORA open to run WhatsApp commands.`;

    waLogs.unshift({
      id: `${Date.now()}`,
      phone,
      email: binding.email,
      command: text,
      reply,
      timestamp: new Date().toLocaleTimeString(),
      pcOnline: online,
    });

    return NextResponse.json({ ok: true, pcOnline: online, reply });
  }

  // Official Meta WhatsApp Cloud API webhook payload
  const entry = body?.entry?.[0]?.changes?.[0]?.value;
  const msg = entry?.messages?.[0];
  if (msg?.from && msg?.text?.body) {
    const phone = normalizePhone(String(msg.from));
    const text = String(msg.text.body).trim();
    const binding = waBindings.get(phone);

    let reply = 'WhatsApp number not linked to any NEXORA account.';
    let online = false;
    let email = 'unlinked';

    if (binding) {
      email = binding.email;
      online = isPcOnline(binding);
      reply = online
        ? executeNexoraWhatsAppCommand(text, binding.email)
        : `Linked PC (${binding.pcLabel}) for ${binding.email} is OFFLINE. Open NEXORA on your email-linked PC first.`;
    }

    waLogs.unshift({
      id: `${Date.now()}`,
      phone,
      email,
      command: text,
      reply,
      timestamp: new Date().toLocaleTimeString(),
      pcOnline: online,
    });

    await sendMetaWhatsAppReply(phone, reply);
  }

  return NextResponse.json({ received: true });
}
