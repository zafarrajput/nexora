'use client';

import React, { useState } from 'react';
import { CreditCard, ShieldCheck, Check, X, Sparkles, Lock } from 'lucide-react';

interface ProCardCheckoutModalProps {
  open: boolean;
  onClose: () => void;
  defaultEmail?: string;
}

export default function ProCardCheckoutModal({ open, onClose, defaultEmail = '' }: ProCardCheckoutModalProps) {
  const [email, setEmail] = useState(defaultEmail);
  const [plan, setPlan] = useState<'pro_monthly' | 'pro_yearly'>('pro_monthly');
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  if (!open) return null;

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
          <Sparkles className="h-3.5 w-3.5" /> NEXORA PRO • GLOBAL EDITION
        </div>

        <h3 className="text-xl font-bold tracking-tight">Upgrade to Unlimited Access</h3>
        <p className="mt-1 text-sm text-zinc-400">
          International Credit & Debit Card billing only (Visa, Mastercard, Amex).
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setPlan('pro_monthly')}
            className={`rounded-xl border p-3 text-left transition ${
              plan === 'pro_monthly' ? 'border-emerald-500 bg-emerald-500/10' : 'border-zinc-800 bg-zinc-900/60'
            }`}
          >
            <div className="text-xs text-zinc-400">Monthly</div>
            <div className="mt-0.5 text-lg font-bold">$19<span className="text-xs font-normal text-zinc-400">/mo</span></div>
          </button>
          <button
            type="button"
            onClick={() => setPlan('pro_yearly')}
            className={`rounded-xl border p-3 text-left transition ${
              plan === 'pro_yearly' ? 'border-emerald-500 bg-emerald-500/10' : 'border-zinc-800 bg-zinc-900/60'
            }`}
          >
            <div className="text-xs text-emerald-400">Annual (Save 35%)</div>
            <div className="mt-0.5 text-lg font-bold">$149<span className="text-xs font-normal text-zinc-400">/yr</span></div>
          </button>
        </div>

        <ul className="mt-4 space-y-2 text-xs text-zinc-300">
          <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-400" /> Unlimited Lead Engine, Hermes 89 Skills & Creator HQ</li>
          <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-400" /> Full Self-Evolving Global Trend Intelligence</li>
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
            {loading ? 'Connecting Secure Card Gateway...' : `Continue with Card ($${plan === 'pro_yearly' ? '149' : '19'})`}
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
