'use client';

import React, { useState } from 'react';
import { CreditCard, ShieldCheck, Check, X, Sparkles, Lock } from 'lucide-react';

interface ProCardCheckoutModalProps {
  open: boolean;
  onClose: () => void;
  defaultEmail?: string;
  initialTier?: 'free' | 'go' | 'plus' | 'pro';
}

const TIER_OPTIONS: Array<{
  id: 'free' | 'go' | 'plus' | 'pro';
  name: string;
  priceLabel: string;
  strikeLabel?: string;
  note: string;
}> = [
  { id: 'free', name: 'Free', priceLabel: 'Rs 0', note: 'Starter access' },
  { id: 'go', name: 'Go', priceLabel: 'Rs 1,200', strikeLabel: 'Rs 1,400', note: '/month' },
  { id: 'plus', name: 'Plus', priceLabel: 'Rs 4,500', strikeLabel: 'Rs 5,700', note: '/month' },
  { id: 'pro', name: 'Pro', priceLabel: 'Rs 20,999', note: '/month' },
];

export default function ProCardCheckoutModal({
  open,
  onClose,
  defaultEmail = '',
  initialTier = 'go',
}: ProCardCheckoutModalProps) {
  const [email, setEmail] = useState(defaultEmail);
  const [plan, setPlan] = useState<'free' | 'go' | 'plus' | 'pro'>(initialTier);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  if (!open) return null;

  const selectedTier = TIER_OPTIONS.find((t) => t.id === plan) ?? TIER_OPTIONS[1];

  async function handleCardCheckout(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatusMsg('');
    try {
      const res = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, plan }),
      });
      const data = await res.json();
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      setStatusMsg(data.message || data.error || 'Card session ready.');
    } catch {
      setStatusMsg('Network error while connecting to card gateway.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950 p-6 text-white shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
          <Sparkles className="h-3.5 w-3.5" /> NEXORA • CARD-ONLY BILLING
        </div>

        <h3 className="text-xl font-bold tracking-tight">Choose Your Plan</h3>
        <p className="mt-1 text-sm text-zinc-400">
          International Credit & Debit Card billing only (Lemon Squeezy, Paddle, Stripe).
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          {TIER_OPTIONS.map((tier) => (
            <button
              key={tier.id}
              type="button"
              onClick={() => setPlan(tier.id)}
              className={`rounded-xl border p-3 text-left transition ${
                plan === tier.id
                  ? 'border-emerald-500 bg-emerald-500/10'
                  : 'border-zinc-800 bg-zinc-900/60'
              }`}
            >
              <div className="text-xs text-zinc-400">{tier.name}</div>
              <div className="mt-0.5 flex items-baseline gap-1.5">
                <span className="text-base font-bold">{tier.priceLabel}</span>
                {tier.strikeLabel && (
                  <span className="text-[11px] text-zinc-500 line-through">{tier.strikeLabel}</span>
                )}
              </div>
              <div className="text-[11px] text-zinc-400">{tier.note}</div>
            </button>
          ))}
        </div>

        <ul className="mt-4 space-y-2 text-xs text-zinc-300">
          <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-400" /> Lead Engine, Hermes Skills & Creator HQ</li>
          <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-400" /> Self-Evolving Global Trend Intelligence</li>
          <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-400" /> Instant activation • Cancel anytime</li>
        </ul>

        <form onSubmit={handleCardCheckout} className="mt-5 space-y-3">
          <div>
            <label className="block text-xs font-medium text-zinc-400">Account Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="mt-1 w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-60"
          >
            <CreditCard className="h-4 w-4" />
            {loading
              ? 'Connecting Secure Card Gateway...'
              : plan === 'free'
                ? 'Activate Free (Rs 0)'
                : `Continue with Card (${selectedTier.priceLabel})`}
          </button>
        </form>

        {statusMsg && (
          <div className="mt-3 rounded-lg border border-zinc-800 bg-zinc-900 p-2.5 text-xs text-emerald-300">
            {statusMsg}
          </div>
        )}

        <div className="mt-4 flex items-center justify-between border-t border-zinc-800/80 pt-3 text-[11px] text-zinc-500">
          <span className="flex items-center gap-1"><Lock className="h-3.5 w-3.5" /> 256-bit SSL Encrypted</span>
          <span className="flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5" /> Visa • Mastercard • Amex</span>
        </div>
      </div>
    </div>
  );
}
// pricing redirect wired for pro-card: /pricing?from=pro-card
