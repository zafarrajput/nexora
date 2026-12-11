import { NextResponse } from 'next/server';
import {
  isAdultAdAllowedInCountry,
  isPcOnline,
  normalizePhone,
  waApprovals,
  waBindings,
  waLogs,
} from '@/lib/whatsapp-bridge';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const email = (searchParams.get('email') || '').toLowerCase().trim();
  const country = (searchParams.get('country') || 'PK').toUpperCase().trim();

  const list = Array.from(waBindings.values())
    .filter((b) => !email || b.email === email)
    .map((b) => ({ ...b, pcOnline: isPcOnline(b) }));
  const logs = waLogs.filter((l) => !email || l.email === email).slice(0, 20);
  const approvals = waApprovals.filter((a) => !email || a.email === email).slice(0, 15);

  return NextResponse.json({
    bindings: list,
    logs,
    approvals,
    adPolicy: {
      country,
      adultAdsAllowed: isAdultAdAllowedInCountry(country),
    },
  });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const email = String(body.email || '').toLowerCase().trim();
  const phone = normalizePhone(String(body.phone || ''));
  const pcLabel = String(body.pcLabel || 'Primary Windows PC').trim();
  const approvalId = String(body.approvalId || '').trim();
  const decision = String(body.decision || '').toUpperCase().trim();

  if (!email) {
    return NextResponse.json({ ok: false, error: 'Email required' }, { status: 400 });
  }

  if (approvalId && (decision === 'APPROVED' || decision === 'REJECTED')) {
    const item = waApprovals.find((a) => a.email === email && a.id === approvalId);
    if (item) item.status = decision as 'APPROVED' | 'REJECTED';
    return NextResponse.json({ ok: true, approvals: waApprovals.filter((a) => a.email === email) });
  }

  if (phone) {
    waBindings.set(phone, {
      phone,
      email,
      pcLabel,
      lastHeartbeat: Date.now(),
    });
  } else {
    for (const [k, v] of waBindings.entries()) {
      if (v.email === email) {
        waBindings.set(k, { ...v, lastHeartbeat: Date.now() });
      }
    }
  }

  const active = Array.from(waBindings.values()).filter((b) => b.email === email);
  return NextResponse.json({ ok: true, activeCount: active.length, bindings: active });
}
