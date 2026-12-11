import React from 'react';
import Link from 'next/link';

export const metadata = { title: 'Terms of Service | NEXORA' };

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16 text-zinc-200">
      <Link href="/" className="text-xs text-emerald-400 hover:underline">&larr; Back to NEXORA</Link>
      <h1 className="mt-4 text-3xl font-bold text-white">Terms of Service</h1>
      <p className="mt-4 leading-relaxed text-zinc-300">By accessing NEXORA, you agree to use our AI creator workflows, lead intelligence, and growth tools in compliance with applicable laws and platform policies. Free tier usage is subject to fair-use rate limits; Pro subscriptions unlock unlimited access.</p>
    </main>
  );
}
