'use client';

import React, { useEffect } from 'react';

interface AdSenseUnitProps {
  slotId: string;
  isProOrOwner?: boolean;
  className?: string;
}

export default function AdSenseUnit({ slotId, isProOrOwner = false, className = '' }: AdSenseUnitProps) {
  const pubId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;

  useEffect(() => {
    if (!pubId || isProOrOwner) return;
    try {
      // @ts-expect-error Google AdSense global queue
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {}
  }, [pubId, isProOrOwner]);

  if (!pubId || isProOrOwner) return null;

  return (
    <div className={`my-4 overflow-hidden rounded-xl border border-zinc-800/70 bg-zinc-950/60 p-2 text-center ${className}`}>
      <div className="mb-1 text-[10px] uppercase tracking-widest text-zinc-500">Sponsored</div>
      <ins
        className="adsbygoogle block"
        style={{ display: 'block' }}
        data-ad-client={pubId}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
