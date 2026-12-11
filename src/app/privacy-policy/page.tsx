import React from 'react';
import Link from 'next/link';

export const metadata = { title: 'Privacy Policy | NEXORA' };

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16 text-zinc-200">
      <Link href="/" className="text-xs text-emerald-400 hover:underline">&larr; Back to NEXORA</Link>
      <h1 className="mt-4 text-3xl font-bold text-white">Privacy Policy</h1>
      <p className="mt-4 leading-relaxed text-zinc-300">NEXORA respects your privacy. We use essential cookies, analytics, and Google AdSense advertising services to keep our free creator and growth intelligence tools accessible. Third-party vendors, including Google, use cookies to serve ads based on prior visits. You may opt out of personalized advertising via Google Ads Settings. Contact: zafarrajput@gmail.com.</p>
    </main>
  );
}
