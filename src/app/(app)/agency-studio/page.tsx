'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Briefcase, ArrowLeft, Download, Search } from 'lucide-react';

type LeadRow = {
  id: string;
  name: string;
  city: string;
  website: string;
  phone: string;
  signals?: string[];
  priority: string;
};

export default function AgencyStudioPage() {
  const [niche, setNiche] = useState('clinic');
  const [city, setCity] = useState('Lahore');
  const [apifyToken, setApifyToken] = useState('');
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [source, setSource] = useState('Ready');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const discoverLeads = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/leads/discover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ niche, city, apifyToken }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setErrorMsg(data?.error || `Lead discovery failed (HTTP ${res.status}).`);
        return;
      }
      setSource(data?.source || 'done');
      setLeads(Array.isArray(data?.leads) ? data.leads : []);
    } catch {
      setErrorMsg('Network error while contacting /api/leads/discover.');
    } finally {
      setLoading(false);
    }
  };

  const downloadCsv = () => {
    const header = 'Name,City,Website,Phone,Priority,Signals\n';
    const rows = leads
      .map((l) =>
        [l.name, l.city, l.website, l.phone, l.priority, (l.signals ?? []).join(' | ')]
          .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
          .join(',')
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexora-leads-${niche}-${city}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="min-h-screen bg-[#05070d] px-4 py-8 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#090d18]/90 p-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-200">
              <Briefcase className="h-3.5 w-3.5" /> Live Lead Finder + Signals + CSV
            </div>
            <h1 className="mt-2 text-2xl font-semibold text-white">Autonomous Agency &amp; Lead Discovery</h1>
            <p className="mt-1 text-sm text-slate-400">Source: {source}</p>
          </div>
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white hover:bg-white/10">
            <ArrowLeft className="h-3.5 w-3.5" /> Home
          </Link>
        </div>

        <div className="grid gap-3 rounded-2xl border border-white/10 bg-[#090d18]/90 p-5 md:grid-cols-4">
          <input value={niche} onChange={(e) => setNiche(e.target.value)} placeholder="Niche (e.g. dentist, clinic)" className="rounded-xl border border-white/10 bg-[#060912] px-3 py-2 text-sm text-white" />
          <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City / Market" className="rounded-xl border border-white/10 bg-[#060912] px-3 py-2 text-sm text-white" />
          <input value={apifyToken} onChange={(e) => setApifyToken(e.target.value)} placeholder="Optional Apify Token" className="rounded-xl border border-white/10 bg-[#060912] px-3 py-2 text-sm text-white" />
          <div className="flex gap-2">
            <button type="button" onClick={discoverLeads} disabled={loading} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60">
              <Search className="h-4 w-4" /> {loading ? 'Scanning...' : 'Find Leads'}
            </button>
            {leads.length > 0 && (
              <button type="button" onClick={downloadCsv} className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs text-white hover:bg-white/20">
                <Download className="h-4 w-4" /> CSV
              </button>
            )}
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-950/60 px-4 py-3 text-xs text-rose-200" role="alert">
            {errorMsg}
          </div>
        )}

        {leads.length > 0 && (
          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#090d18]/90">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 text-slate-400">
                <tr>
                  <th className="p-3">Business</th>
                  <th className="p-3">Website</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3">Signals</th>
                  <th className="p-3">Priority</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {leads.map((l) => (
                  <tr key={l.id}>
                    <td className="p-3 font-medium text-white">{l.name}</td>
                    <td className="p-3 text-slate-300">{l.website}</td>
                    <td className="p-3 text-slate-300">{l.phone}</td>
                    <td className="p-3 text-amber-200">{(l.signals ?? []).join(', ')}</td>
                    <td className="p-3 text-emerald-300">{l.priority}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
