import { NextRequest, NextResponse } from 'next/server';

type TierKey = 'free' | 'go' | 'plus' | 'pro' | 'pro_monthly' | 'pro_yearly';

const TIERS: Record<string, { label: string; pkr: number; usdFallback: number; interval: 'month' | 'year' }> = {
  free: { label: 'NEXORA Free', pkr: 0, usdFallback: 0, interval: 'month' },
  go: { label: 'NEXORA Go', pkr: 1200, usdFallback: 5, interval: 'month' },
  plus: { label: 'NEXORA Plus', pkr: 4500, usdFallback: 19, interval: 'month' },
  pro: { label: 'NEXORA Pro', pkr: 20999, usdFallback: 79, interval: 'month' },
  pro_monthly: { label: 'NEXORA Pro Monthly', pkr: 20999, usdFallback: 79, interval: 'month' },
  pro_yearly: { label: 'NEXORA Pro Annual', pkr: 209990, usdFallback: 790, interval: 'year' },
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || '').trim();
    const rawPlan = String(body.plan || 'go').toLowerCase() as TierKey;
    const tierKey = rawPlan in TIERS ? rawPlan : 'go';
    const tier = TIERS[tierKey];

    if (!email || !email.includes('@')) {
      return NextResponse.json({ ok: false, error: 'Valid email is required' }, { status: 400 });
    }

    if (tier.pkr === 0) {
      return NextResponse.json({
        ok: true,
        provider: 'free_tier',
        plan_tier: 'free',
        amountPkr: 0,
        message: 'Free tier active (Rs 0/month). No card charge required.',
      });
    }

    // Option A: Lemon Squeezy (Card-only)
    const lsApiKey = process.env.LEMONSQUEEZY_API_KEY;
    const lsStoreId = process.env.LEMONSQUEEZY_STORE_ID;
    const lsVariantMap: Record<string, string | undefined> = {
      go: process.env.LEMONSQUEEZY_GO_VARIANT_ID || process.env.LEMONSQUEEZY_MONTHLY_VARIANT_ID,
      plus: process.env.LEMONSQUEEZY_PLUS_VARIANT_ID || process.env.LEMONSQUEEZY_MONTHLY_VARIANT_ID,
      pro: process.env.LEMONSQUEEZY_PRO_VARIANT_ID || process.env.LEMONSQUEEZY_MONTHLY_VARIANT_ID,
      pro_monthly: process.env.LEMONSQUEEZY_MONTHLY_VARIANT_ID,
      pro_yearly: process.env.LEMONSQUEEZY_YEARLY_VARIANT_ID,
    };
    const lsVariantId = lsVariantMap[tierKey];

    if (lsApiKey && lsStoreId && lsVariantId) {
      const lsRes = await fetch('https://api.lemonsqueezy.com/v1/checkouts', {
        method: 'POST',
        headers: {
          Accept: 'application/vnd.api+json',
          'Content-Type': 'application/vnd.api+json',
          Authorization: `Bearer ${lsApiKey}`,
        },
        body: JSON.stringify({
          data: {
            type: 'checkouts',
            attributes: {
              checkout_data: { email, custom: { user_email: email, plan_tier: tierKey, amount_pkr: String(tier.pkr) } },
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
        return NextResponse.json({ ok: true, provider: 'lemonsqueezy', checkoutUrl, plan_tier: tierKey, amountPkr: tier.pkr });
      }
    }

    // Option B: Paddle Billing (Card-only)
    const paddleKey = process.env.PADDLE_API_KEY;
    const paddlePriceMap: Record<string, string | undefined> = {
      go: process.env.PADDLE_GO_PRICE_ID || process.env.PADDLE_MONTHLY_PRICE_ID,
      plus: process.env.PADDLE_PLUS_PRICE_ID || process.env.PADDLE_MONTHLY_PRICE_ID,
      pro: process.env.PADDLE_PRO_PRICE_ID || process.env.PADDLE_MONTHLY_PRICE_ID,
      pro_monthly: process.env.PADDLE_MONTHLY_PRICE_ID,
      pro_yearly: process.env.PADDLE_YEARLY_PRICE_ID,
    };
    const paddlePriceId = paddlePriceMap[tierKey];

    if (paddleKey && paddlePriceId) {
      const paddleRes = await fetch('https://api.paddle.com/transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${paddleKey}`,
        },
        body: JSON.stringify({
          items: [{ price_id: paddlePriceId, quantity: 1 }],
          custom_data: { user_email: email, plan_tier: tierKey, amount_pkr: String(tier.pkr) },
        }),
      });
      const paddleData = await paddleRes.json();
      const checkoutUrl = paddleData?.data?.checkout?.url;
      if (paddleRes.ok && checkoutUrl) {
        return NextResponse.json({ ok: true, provider: 'paddle', checkoutUrl, plan_tier: tierKey, amountPkr: tier.pkr });
      }
    }

    // Option C: Stripe (Card-only)
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (stripeKey) {
      const origin = req.nextUrl.origin;
      const params = new URLSearchParams();
      params.append('mode', 'subscription');
      params.append('customer_email', email);
      params.append('success_url', `${origin}/dashboard?billing=success&tier=${tierKey}`);
      params.append('cancel_url', `${origin}/pricing?billing=cancelled`);
      params.append('line_items[0][price_data][currency]', 'pkr');
      params.append('line_items[0][price_data][product_data][name]', tier.label);
      params.append('line_items[0][price_data][unit_amount]', String(tier.pkr * 100));
      params.append('line_items[0][price_data][recurring][interval]', tier.interval);
      params.append('line_items[0][quantity]', '1');
      params.append('metadata[user_email]', email);
      params.append('metadata[plan_tier]', tierKey);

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
        return NextResponse.json({ ok: true, provider: 'stripe', checkoutUrl: session.url, plan_tier: tierKey, amountPkr: tier.pkr });
      }
    }

    return NextResponse.json({
      ok: true,
      provider: 'card_gateway_pending',
      plan_tier: tierKey,
      amountPkr: tier.pkr,
      message: `Card checkout ready for ${email} (${tier.label} - Rs ${tier.pkr.toLocaleString()}). Add Lemon Squeezy, Paddle, or Stripe keys in Vercel to process live card charges.`,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Checkout error';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}