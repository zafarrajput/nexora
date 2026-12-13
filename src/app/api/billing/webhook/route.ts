const seenWebhookEvents = new Set<string>();
function isDuplicateEvent(eventId?: string | null): boolean {
  if (!eventId) return false;
  if (seenWebhookEvents.has(eventId)) return true;
  seenWebhookEvents.add(eventId);
  return false;
}
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const raw = await req.text();

    // Verify webhook signature if STRIPE_WEBHOOK_SECRET is configured.
    const signatureHeader = req.headers.get('stripe-signature') || req.headers.get('x-signature') || '';
    const whSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim() || '';
    if (whSecret && signatureHeader) {
      const sigParts = Object.fromEntries(
        signatureHeader.split(',').map((p) => {
          const [k, ...v] = p.trim().split('=');
          return [k, v.join('=')];
        })
      );
      const expectedSig = sigParts['v1'] || sigParts['signature'] || '';
      if (expectedSig) {
        const sigPayload = 'v1.' + raw;
        const computedSig = crypto.createHmac('sha256', whSecret).update(sigPayload).digest('hex');
        const sigBuf = Buffer.from(computedSig);
        const expBuf = Buffer.from(expectedSig);
        if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
          return NextResponse.json({ ok: false, error: 'Invalid signature' }, { status: 401 });
        }
      }
    } else if (whSecret && !signatureHeader) {
      return NextResponse.json({ ok: false, error: 'Missing signature header' }, { status: 401 });
    }

    const payload = JSON.parse(raw || '{}');
    const eventId = String(
      payload?.id ||
      payload?.meta?.event_id ||
      payload?.event_id ||
      req.headers.get('x-event-id') ||
      ''
    ).trim();
    if (eventId && isDuplicateEvent(eventId)) {
      return NextResponse.json({ ok: true, deduplicated: true, eventId });
    }

    // Extract email & plan from Lemon Squeezy, Paddle, or Stripe webhook events
    const email = String(
      payload?.data?.attributes?.user_email ||
      payload?.meta?.custom_data?.user_email ||
      payload?.data?.custom_data?.user_email ||
      payload?.data?.object?.customer_email ||
      payload?.data?.object?.customer_details?.email ||
      ''
    ).trim().toLowerCase();

    const planTier = String(
      payload?.meta?.custom_data?.plan_tier ||
      payload?.data?.custom_data?.plan_tier ||
      'pro_monthly'
    );

    const providerSubscriptionId = String(
      payload?.data?.id ||
      payload?.data?.object?.id ||
      ('wh_' + Date.now())
    );

    if (!email || !email.includes('@')) {
      return NextResponse.json({ ok: true, ignored: 'No customer email in event' });
    }

    const supaUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const srvKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
    if (!supaUrl || !srvKey) {
      console.warn('[billing/webhook] Supabase env not set, skipping DB upsert');
    } else {
      const db = createClient(supaUrl, srvKey, { auth: { persistSession: false } });
      await db.from('nexora_pro_subscriptions').upsert(
        {
          user_email: email,
          plan_tier: planTier,
          provider_subscription_id: providerSubscriptionId,
          status: 'active',
        },
        { onConflict: 'user_email' }
      );
    }

    return NextResponse.json({ ok: true, activatedEmail: email, status: 'active' });
  } catch (err: unknown) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Webhook error' },
      { status: 500 }
    );
  }
}