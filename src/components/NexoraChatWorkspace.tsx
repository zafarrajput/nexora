'use client';
import VoiceSearchBar from "@/components/VoiceSearchBar";

import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Bot, User, Loader2, Trash2 } from 'lucide-react';
import AdSenseUnit from '@/components/AdSenseUnit';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export default function NexoraChatWorkspace() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: 'Hi! What would you like to work on or solve today?',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const updated: ChatMessage[] = [...messages, { role: 'user', content: text }];
    setMessages(updated);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history: updated }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.reply || data.error || 'Please try again.' },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Connection issue Ã¢â‚¬â€ please send your message again.' },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mx-auto my-6 max-w-6xl rounded-2xl border border-zinc-800 bg-[#101014] shadow-2xl">
      <div className="flex items-center justify-between border-b border-zinc-800/90 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-white">Ask NEXORA AI - Live Problem Solver</h2>
            <p className="text-[11px] text-zinc-400">Replies in ALL Languages (Urdu, Roman Urdu, English, Arabic, Hindi & more) - Learns & evolves automatically</p>
      <div className="px-4 pt-3"><VoiceSearchBar /></div>
          </div>
        </div>
        {messages.length > 1 && (
          <button
            type="button"
            onClick={() => setMessages(messages.slice(0, 1))}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 px-2.5 py-1 text-[11px] text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            <Trash2 className="h-3 w-3" /> Clear
          </button>
        )}
      </div>

      <div className="max-h-[420px] space-y-4 overflow-y-auto p-5">
        {messages.map((m, i) => (
          <div key={i} className={`flex items-start gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                m.role === 'user' ? 'bg-blue-500/20 text-blue-300' : 'bg-emerald-500/20 text-emerald-300'
              }`}
            >
              {m.role === 'user' ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
            </div>
            <div
              className={`max-w-[82%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-xs leading-relaxed sm:text-sm ${
                m.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'border border-zinc-800 bg-zinc-900/90 text-zinc-200'
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Loader2 className="h-4 w-4 animate-spin text-emerald-400" /> NEXORA AI is thinking...
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="px-5">
        <AdSenseUnit slotId="9988776655" />
      </div>

      <form onSubmit={sendMessage} className="flex items-center gap-2 border-t border-zinc-800/90 p-4">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Apni baat, pareshani, ya sawal yahan likhein..."
          className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-50"
        >
          <Send className="h-4 w-4" /> Send
        </button>
      </form>
    </section>
  );
}
