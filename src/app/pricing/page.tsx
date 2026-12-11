'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, Sparkles, Zap, Shield, Layers, Megaphone, Cpu } from 'lucide-react';
import ProCardCheckoutModal from '@/components/ProCardCheckoutModal';

export default function PricingPage() {
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  return (
    <main className="min-h-screen bg-[#0a0a0c] px-4 py-14 text-white sm:px-8">
      <ProCardCheckoutModal open={checkoutOpen} onClose={() => setCheckoutOpen(false)} />

      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col items-center text-center">
          <Link href="/" className="mb-4 text-xs font-medium text-emerald-400 hover:underline">
            &larr; Back to NEXORA
          </Link>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Upgrade your plan</h1>
          <p className="mt-2 max-w-xl text-sm text-zinc-400">
            Start free with ad-supported access, or unlock ad-free frontier intelligence with international card billing.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
          {/* 1. FREE */}
          <div className="flex flex-col justify-between rounded-2xl border border-zinc-800/90 bg-[#121216] p-6">
            <div>
              <div className="text-sm font-medium text-zinc-400">Free</div>
              <h2 className="mt-2 text-2xl font-bold">Try NEXORA</h2>
              <p className="mt-1 text-xs text-zinc-400">See what AI can do.</p>

              <Link
                href="/dashboard"
                className="mt-5 block w-full rounded-full border border-zinc-700 bg-zinc-900 py-2.5 text-center text-xs font-semibold text-zinc-300 transition hover:bg-zinc-800"
              >
                Your current plan
              </Link>

              <div className="mt-6 flex items-baseline gap-1.5">
                <span className="text-xs text-zinc-400">Rs</span>
                <span className="text-3xl font-bold">0</span>
                <span className="text-xs text-zinc-400">/ month</span>
              </div>

              <ul className="mt-6 space-y-3 text-xs text-zinc-300">
                <li className="flex items-start gap-2.5"><Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" /> Everyday AI workspace access</li>
                <li className="flex items-start gap-2.5"><Layers className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" /> Limited access to AI tools</li>
                <li className="flex items-start gap-2.5"><Shield className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" /> Standard memory & trend lookup</li>
                <li className="flex items-start gap-2.5"><Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" /> Ad supported</li>
              </ul>
            </div>

            <p className="mt-8 border-t border-zinc-800/80 pt-3 text-[11px] text-zinc-500">
              Unlimited subject to fair-use guardrails.
            </p>
          </div>

          {/* 2. GO */}
          <div className="flex flex-col justify-between rounded-2xl border border-zinc-800/90 bg-[#121216] p-6">
            <div>
              <div className="text-sm font-medium text-zinc-400">Go</div>
              <h2 className="mt-2 text-2xl font-bold">Expanded access</h2>
              <p className="mt-1 text-xs text-zinc-400">Work more with extended usage.</p>

              <button
                onClick={() => setCheckoutOpen(true)}
                className="mt-5 w-full rounded-full bg-white py-2.5 text-xs font-semibold text-zinc-950 transition hover:bg-zinc-200"
              >
                Start now
              </button>

              <div className="mt-6">
                <div className="text-xs text-zinc-500 line-through">Rs 1,400</div>
                <div className="flex flex-wrap items-baseline gap-1.5">
                  <span className="text-xs text-zinc-400">Rs</span>
                  <span className="text-3xl font-bold">1,200</span>
                  <span className="text-xs text-zinc-400">/ month (inclusive of VAT)</span>
                </div>
              </div>

              <ul className="mt-6 space-y-3 text-xs text-zinc-300">
                <li className="flex items-start gap-2.5"><Zap className="mt-0.5 h-4 w-4 shrink-0 text-zinc-300" /> More use of tools across all workflows</li>
                <li className="flex items-start gap-2.5"><Layers className="mt-0.5 h-4 w-4 shrink-0 text-zinc-300" /> Extended Lead Engine & Creator HQ runs</li>
                <li className="flex items-start gap-2.5"><Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-zinc-300" /> Expanded self-evolving memory storage</li>
                <li className="flex items-start gap-2.5"><Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-zinc-300" /> Ad supported</li>
              </ul>
            </div>

            <p className="mt-8 border-t border-zinc-800/80 pt-3 text-[11px] text-zinc-500">
              This plan may include ads. Card billing only.
            </p>
          </div>

          {/* 3. PLUS (RECOMMENDED) */}
          <div className="flex flex-col justify-between rounded-2xl border border-blue-500/60 bg-gradient-to-b from-[#131d33] to-[#0f131f] p-6 shadow-xl shadow-blue-950/30">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-blue-300">Plus</span>
                <span className="rounded-full bg-blue-500/20 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-blue-300">
                  RECOMMENDED
                </span>
              </div>
              <h2 className="mt-2 text-2xl font-bold">Your personal AI</h2>
              <p className="mt-1 text-xs text-blue-200/70">Proactive help that builds on past workflows.</p>

              <button
                onClick={() => setCheckoutOpen(true)}
                className="mt-5 w-full rounded-full bg-blue-500 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-400"
              >
                + Start now
              </button>

              <div className="mt-6">
                <div className="text-xs text-blue-200/50 line-through">Rs 5,700</div>
                <div className="flex flex-wrap items-baseline gap-1.5">
                  <span className="text-xs text-zinc-300">Rs</span>
                  <span className="text-3xl font-bold">4,500</span>
                  <span className="text-xs text-zinc-300">/ month (exclusive of VAT)</span>
                </div>
              </div>

              <ul className="mt-6 space-y-3 text-xs text-zinc-200">
                <li className="flex items-start gap-2.5"><Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" /> Unlimited core tools & complex AI workflows</li>
                <li className="flex items-start gap-2.5"><Zap className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" /> Full Hermes 89 Skills & 8-Track Playbook</li>
                <li className="flex items-start gap-2.5"><Layers className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" /> Expanded memory & multi-channel workspace</li>
                <li className="flex items-start gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /> No ads</li>
              </ul>
            </div>

            <p className="mt-8 border-t border-blue-500/20 pt-3 text-[11px] text-blue-200/60">
              International Visa, Mastercard & Amex accepted.
            </p>
          </div>

          {/* 4. PRO */}
          <div className="flex flex-col justify-between rounded-2xl border border-zinc-800/90 bg-[#121216] p-6">
            <div>
              <div className="text-sm font-medium text-zinc-400">Pro</div>
              <h2 className="mt-2 text-2xl font-bold">Frontier intelligence</h2>
              <p className="mt-1 text-xs text-zinc-400">Our most powerful models and agents.</p>

              <button
                onClick={() => setCheckoutOpen(true)}
                className="mt-5 w-full rounded-full bg-white py-2.5 text-xs font-semibold text-zinc-950 transition hover:bg-zinc-200"
              >
                Start now
              </button>

              <div className="mt-6 flex flex-wrap items-baseline gap-1.5">
                <span className="text-xs text-zinc-400">Rs</span>
                <span className="text-3xl font-bold">20,999</span>
                <span className="text-xs text-zinc-400">/ month (inclusive of VAT)</span>
              </div>

              <ul className="mt-6 space-y-3 text-xs text-zinc-300">
                <li className="flex items-start gap-2.5"><Cpu className="mt-0.5 h-4 w-4 shrink-0 text-zinc-300" /> Most powerful models & autonomous agents</li>
                <li className="flex items-start gap-2.5"><Zap className="mt-0.5 h-4 w-4 shrink-0 text-zinc-300" /> Sellbird 24/7 autonomous outreach engine</li>
                <li className="flex items-start gap-2.5"><Layers className="mt-0.5 h-4 w-4 shrink-0 text-zinc-300" /> Maximum memory & agency-scale exports</li>
                <li className="flex items-start gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /> No ads</li>
              </ul>
            </div>

            <p className="mt-8 border-t border-zinc-800/80 pt-3 text-[11px] text-zinc-500">
              Early access to new tools & priority compute.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
