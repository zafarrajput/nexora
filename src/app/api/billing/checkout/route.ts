import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

import { SITE_URL } from '@/lib/site';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();
    const plan = body.plan === 'pro_yearly' ? 'pro_yearly' : 'pro_monthly';
    const amountUsd = plan === 'pro_yearly' ? 149 : 19;
    const origin = req.headers.get('origin') || SITE_URL;

    if (!email || !email.includes('@')) {
      return NextResponse.json({ ok: false, error: 'Valid email address is required.' }, { status: 400 });
    }

    // Option A: Lemon Squeezy (Best for Pakistan without US/UK LLC — supports Payoneer & Pakistani Bank)
    const lsApiKey = process.env.LEMONSQUEEZY_API_KEY;
    const lsStoreId = process.env.LEMONSQUEEZY_STORE_ID;
    const lsVariantId = plan === 'pro_yearly'
      ? process.env.LEMONSQUEEZY_YEARLY_VARIANT_ID
      : process.env.LEMONSQUEEZY_MONTHLY_VARIANT_ID;

    if (lsApiKey && lsStoreId && lsVariantId) {
      const lsRes = await fetch('https://api.lemonsqueezy.com/v1/checkouts', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${lsApiKey}`,
          Accept: 'application/vnd.api+json',
          'Content-Type': 'application/vnd.api+json',
        },
        body: JSON.stringify({
          data: {
            type: 'checkouts',
            attributes: {
              checkout_data: { email, custom: { user_email: email, plan_tier: plan } },
              product_options: { redirect_url: `${origin}/dashboard?pro=active` },
            },
            relationships: {
              store: { data: { type: 'stores', id: String(lsStoreId) } },
              variant: { data: { type: 'variants', id: String(lsVariantId) } },
            },
          },
        }),
      });
      const lsData = await lsRes.json();
      const checkoutUrl = lsData?.data?.attributes?.url;
      if (lsRes.ok && checkoutUrl) {
        return NextResponse.json({ ok: true, provider: 'lemonsqueezy', checkoutUrl });
      }
    }

    // Option B: Paddle Billing (Also supports Pakistan without LLC)
    const paddleKey = process.env.PADDLE_API_KEY;
    const paddlePriceId = plan === 'pro_yearly'
      ? process.env.PADDLE_YEARLY_PRICE_ID
      : process.env.PADDLE_MONTHLY_PRICE_ID;

    if (paddleKey && paddlePriceId) {
      const paddleRes = await fetch('https://api.paddle.com/transactions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${paddleKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: [{ price_id: paddlePriceId, quantity: 1 }],
          custom_data: { user_email: email, plan_tier: plan },
        }),
      });
      const paddleData = await paddleRes.json();
      const checkoutUrl = paddleData?.data?.checkout?.url;
      if (paddleRes.ok && checkoutUrl) {
        return NextResponse.json({ ok: true, provider: 'paddle', checkoutUrl });
      }
    }

    // Option C: Stripe (If using US/UK LLC)
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (stripeKey) {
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
        return NextResponse.json({ ok: true, provider: 'stripe', checkoutUrl: session.url });
      }
    }

    // Fallback: Save card checkout intent cleanly in Supabase while gateway keys are pending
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
          status: 'pending_gateway_keys',
        },
        { onConflict: 'user_email' }
      );
    }

    return NextResponse.json({
      ok: true,
      mode: 'card_ready',
      message: `Card checkout ready for ${email} ($${amountUsd}). Add Lemon Squeezy, Paddle, or Stripe keys in Vercel to process live card charges.`,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Checkout failed' },
      { status: 500 }
    );
  }
}
