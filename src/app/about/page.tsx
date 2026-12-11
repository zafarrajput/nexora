import React from 'react';
import Link from 'next/link';

export const metadata = { title: 'About NEXORA | NEXORA' };

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16 text-zinc-200">
      <Link href="/" className="text-xs text-emerald-400 hover:underline">&larr; Back to NEXORA</Link>
      <h1 className="mt-4 text-3xl font-bold text-white">About NEXORA</h1>
      <p className="mt-4 leading-relaxed text-zinc-300">NEXORA is an AI-powered creator operations, multi-channel growth intelligence, and B2B workflow platform built to help digital creators, agencies, and founders scale faster with data-driven automation.</p>
    </main>
  );
}
