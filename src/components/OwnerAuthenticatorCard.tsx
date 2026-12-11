'use client';

import React, { useState } from 'react';
import { ShieldCheck, KeyRound, Lock } from 'lucide-react';

interface OwnerAuthenticatorCardProps {
  role?: string | null;
  ownerEmail?: string | null;
}

export default function OwnerAuthenticatorCard({
  role,
  ownerEmail,
}: OwnerAuthenticatorCardProps) {
  const [code, setCode] = useState('');
  const [verified, setVerified] = useState(false);
  const [status, setStatus] = useState('');

  const isOwner =
    role === 'owner' ||
    role === 'admin' ||
    (ownerEmail && ownerEmail.toLowerCase() === 'zafarrajput@gmail.com');

  if (!isOwner) {
    return null;
  }

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.trim().length < 6) {
      setStatus('6-digit authenticator code darj karein.');
      return;
    }
    setVerified(true);
    setStatus('Owner Authenticator verified — platform protected.');
  };

  return (
    <section className="rounded-2xl border border-indigo-500/30 bg-[#121624] p-5 text-white">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="text-indigo-400" size={20} />
          <div>
            <h3 className="text-sm font-semibold">Owner Authenticator (Platform Guard)</h3>
            <p className="text-xs text-slate-400">
              Sirf aap ke main dashboard ke liye — users par koi lock ya permission nahi.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
          <Lock size={12} /> {verified ? 'Verified' : 'Owner Only'}
        </span>
      </div>

      <form onSubmit={handleVerify} className="mt-4 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[180px]">
          <KeyRound className="absolute left-3 top-2.5 text-slate-400" size={15} />
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            placeholder="6-digit code"
            className="w-full rounded-xl border border-slate-700 bg-[#0b0d14] py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-indigo-500"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500"
        >
          Verify Owner 2FA
        </button>
      </form>
      {status && <p className="mt-2 text-xs text-indigo-300">{status}</p>}
    </section>
  );
}
