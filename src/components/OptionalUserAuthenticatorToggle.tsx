'use client';

import React, { useState } from 'react';
import { MailCheck } from 'lucide-react';

export default function OptionalUserAuthenticatorToggle() {
  const [enabled, setEnabled] = useState(false);
  const [email, setEmail] = useState('');
  const [saved, setSaved] = useState(false);

  const handleToggle = () => {
    const next = !enabled;
    setEnabled(next);
    setSaved(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSaved(true);
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-[#10131f] p-4 text-white">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MailCheck className="text-sky-400" size={18} />
          <div>
            <p className="text-sm font-medium">Optional Gmail Authenticator</p>
            <p className="text-xs text-slate-400">
              Apni marzi se lagayein ya chhor dein — install ke liye kisi permission ki zaroorat nahi.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleToggle}
          className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
        >
          {enabled ? 'Disable' : 'Enable (Optional)'}
        </button>
      </div>

      {enabled && (
        <form onSubmit={handleSave} className="mt-3 flex flex-wrap gap-2">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="apni@gmail.com"
            className="flex-1 min-w-[200px] rounded-xl border border-slate-700 bg-[#0b0d14] px-3 py-2 text-sm text-white outline-none focus:border-sky-500"
          />
          <button
            type="submit"
            className="rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-500"
          >
            Link Gmail 2FA
          </button>
        </form>
      )}
      {saved && (
        <p className="mt-2 text-xs text-emerald-400">
          Aapki Gmail ({email}) ke saath optional authenticator set ho gaya.
        </p>
      )}
    </div>
  );
}
