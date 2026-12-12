'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Briefcase, ArrowLeft, Globe, Send, Gamepad2 } from 'lucide-react';

export default function AgencyStudioPage() {
  const [niche, setNiche] = useState('Dental Clinics & Local Agencies');
  const [city, setCity] = useState('Lahore / Remote US');
  const [offer, setOffer] = useState('Short-form clipping + landing page sprint');
  const [briefs, setBriefs] = useState<string[]>([
    'Lead Queue: Maps/Social prospect list ready for outreach & CSV export.',
    'Sellbird 24/7 Runner: Personalized intro + reply classifier + calendar slot tracker.',
  ]);

  const generateCampaign = () => {
    setBriefs([
      `Scraped Blueprint: ${niche} in ${city} (filtering missing-website prospects first).`,
      `Sellbird Sequence: 3-step outreach for "${offer}" with automated follow-up triggers.`,
      `Digital Asset Pack: HTML5 mini-game + Notion/SVG lead magnet bundle queued.`,
    ]);
  };

  return (
    <main className="min-h-screen bg-[#05070d] px-4 py-8 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#090d18]/90 p-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-200">
              <Briefcase className="h-3.5 w-3.5" />
              Leads, Sellbird &amp; Digital Products
            </div>
            <h1 className="mt-2 text-2xl font-semibold text-white">Autonomous Agency, Lead Scraper &amp; HTML5 Studio</h1>
            <p className="mt-1 text-sm text-slate-400">Build niche prospect lists, run 24/7 outreach sequences, and package HTML5 games or digital assets.</p>
          </div>
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white hover:bg-white/10">
            <ArrowLeft className="h-3.5 w-3.5" /> Home
          </Link>
        </div>

        <div className="grid gap-4 rounded-2xl border border-white/10 bg-[#090d18]/90 p-5 md:grid-cols-3">
          <div>
            <label className="flex items-center gap-1.5 text-xs text-slate-400"><Globe className="h-3.5 w-3.5" /> Target Niche</label>
            <input value={niche} onChange={(e) => setNiche(e.target.value)} className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#060912] px-3 py-2 text-sm text-white" />
          </div>
          <div>
            <label className="text-xs text-slate-400">City / Market</label>
            <input value={city} onChange={(e) => setCity(e.target.value)} className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#060912] px-3 py-2 text-sm text-white" />
          </div>
          <div>
            <label className="flex items-center gap-1.5 text-xs text-slate-400"><Gamepad2 className="h-3.5 w-3.5" /> Offer / Product</label>
            <input value={offer} onChange={(e) => setOffer(e.target.value)} className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#060912] px-3 py-2 text-sm text-white" />
          </div>
        </div>

        <button type="button" onClick={generateCampaign} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:brightness-110">
          <Send className="h-4 w-4" /> Generate Lead &amp; Outreach Plan
        </button>

        <div className="space-y-2">
          {briefs.map((b) => (
            <div key={b} className="rounded-xl border border-white/10 bg-[#090d18]/90 p-4 text-xs text-slate-200">{b}</div>
          ))}
        </div>
      </div>
    </main>
  );
}