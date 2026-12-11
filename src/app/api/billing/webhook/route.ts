import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: NextRequest) {
  try {
    const raw = await req.text();
    const payload = JSON.parse(raw || '{}');

    // Extract email & plan automatically from Lemon Squeezy, Paddle, or Stripe webhook events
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

    const sessionId = String(
      payload?.data?.id ||
      payload?.data?.object?.id ||
      `wh_${Date.now()}`
    );

    if (!email || !email.includes('@')) {
      return NextResponse.json({ ok: true, ignored: 'No customer email in event' });
    }

    const supaUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const srvKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
    if (supaUrl && srvKey) {
      const db = createClient(supaUrl, srvKey, { auth: { persistSession: false } });
      await db.from('nexora_pro_subscriptions').upsert(
        {
          user_email: email,
          plan_tier: planTier,
          amount_usd: planTier === 'pro_yearly' ? 149 : 19,
          payment_method: 'card',
          stripe_session_id: sessionId,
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
