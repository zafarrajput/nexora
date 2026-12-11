import React from 'react';
import Link from 'next/link';

export const metadata = { title: 'Contact Us | NEXORA' };

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16 text-zinc-200">
      <Link href="/" className="text-xs text-emerald-400 hover:underline">&larr; Back to NEXORA</Link>
      <h1 className="mt-4 text-3xl font-bold text-white">Contact Us</h1>
      <p className="mt-4 leading-relaxed text-zinc-300">For support, enterprise inquiries, partnerships, or billing questions, reach our team directly at zafarrajput@gmail.com. Typical response time is within 24 business hours.</p>
    </main>
  );
}
