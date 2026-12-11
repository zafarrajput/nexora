'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Sparkles, Heart } from 'lucide-react';
import WeddingCardMaker from '@/components/studio/WeddingCardMaker';

export default function QuickPromptBar() {
  const router = useRouter();
  const [prompt, setPrompt] = useState('');
  const [showShaadiModal, setShowShaadiModal] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = prompt.trim().toLowerCase();
    if (!q) {
      router.push('/content-studio');
      return;
    }
    if (q.includes('shaadi') || q.includes('wedding') || q.includes('card') || q.includes('nikah')) {
      setShowShaadiModal(true);
    } else if (q.includes('whatsapp') || q.includes('approve') || q.includes('haan')) {
      router.push('/whatsapp-bridge');
    } else if (q.includes('video') || q.includes('render') || q.includes('edit') || q.includes('studio')) {
      router.push('/studio');
    } else if (q.includes('mcn') || q.includes('channel') || q.includes('fatah') || q.includes('toon')) {
      router.push('/mcn');
    } else {
      router.push('/content-studio');
    }
  };

  return (
    <>
      <form
        onSubmit={handleSubmit}
        className="mt-6 flex flex-col gap-2.5 rounded-2xl border border-[#6d5dfc]/40 bg-[#121624] p-3 sm:flex-row sm:items-center"
      >
        <div className="flex flex-1 items-center gap-2.5 px-2">
          <Sparkles size={18} className="shrink-0 text-[#9c8eff]" />
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Yahan likho: shaadi card, video banao, script likho, WhatsApp approve, ya MCN check..."
            className="w-full bg-transparent text-sm text-white placeholder:text-slate-400 focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowShaadiModal(true)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-500/15 px-3.5 py-2.5 text-sm font-semibold text-amber-200 transition hover:bg-amber-500/25"
          >
            <Heart size={15} /> Shaadi Card Popup
          </button>
          <button
            type="submit"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#6d5dfc] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5c4cf0]"
          >
            Start <ArrowRight size={15} />
          </button>
        </div>
      </form>

      {showShaadiModal && (
        <WeddingCardMaker asModal onClose={() => setShowShaadiModal(false)} />
      )}
    </>
  );
}
