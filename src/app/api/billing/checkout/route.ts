import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();
    const plan = body.plan === 'pro_yearly' ? 'pro_yearly' : 'pro_monthly';
    const amountUsd = plan === 'pro_yearly' ? 149 : 19;

    if (!email || !email.includes('@')) {
      return NextResponse.json({ ok: false, error: 'Valid email address is required.' }, { status: 400 });
    }

    // If Stripe Secret Key is configured in Vercel/env, create a real Stripe Card Checkout Session
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (stripeKey) {
      const origin = req.headers.get('origin') || 'https://nexora.vercel.app';
      const params = new URLSearchParams();
      params.append('mode', 'subscription');
      params.append('payment_method_types[]', 'card');
      params.append('customer_email', email);
      params.append('success_url', `${origin}/dashboard?pro=active`);
      params.append('cancel_url', `${origin}/dashboard?pro=cancelled`);
      params.append('line_items[0][price_data][currency]', 'usd');
      params.append('line_items[0][price_data][product_data][name]', plan === 'pro_yearly' ? 'NEXORA Pro Annual' : 'NEXORA Pro Monthly');
      params.append('line_items[0][price_data][unit_amount]', String(amountUsd * 100));
      params.append('line_items[0][price_data][recurring][interval]', plan === 'pro_yearly' ? 'year' : 'month');
      params.append('line_items[0][quantity]', '1');

      const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${stripeKey}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params.toString(),
      });
      const session = await stripeRes.json();
      if (stripeRes.ok && session.url) {
        return NextResponse.json({ ok: true, mode: 'stripe', checkoutUrl: session.url });
      }
    }

    // Record Pro Card intent / instant activation in Supabase when testing or awaiting Stripe key
    const supaUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const srvKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
    if (supaUrl && srvKey) {
      const db = createClient(supaUrl, srvKey, { auth: { persistSession: false } });
      await db.from('nexora_pro_subscriptions').upsert(
        {
          user_email: email,
          plan_tier: plan,
          amount_usd: amountUsd,
          payment_method: 'card',
          status: stripeKey ? 'pending_card' : 'active_preview',
        },
        { onConflict: 'user_email' }
      );
    }

    return NextResponse.json({
      ok: true,
      mode: 'card_ready',
      message: `Pro Card Checkout initialized for ${email} ($${amountUsd}/mo). Add STRIPE_SECRET_KEY in Vercel to accept live Visa/Mastercard charges.`,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Checkout failed' },
      { status: 500 }
    );
  }
}
