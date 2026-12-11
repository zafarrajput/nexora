'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Send, Plus, Bot, User, Loader2, ArrowLeft, Sparkles } from 'lucide-react';

interface ChatMsg {
  role: 'user' | 'assistant';
  content: string;
}

interface Thread {
  id: string;
  title: string;
  messages: ChatMsg[];
}

const INITIAL_MSG: ChatMsg = {
  role: 'assistant',
  content: 'Ji bilkul, main hazir hoon — jis language mein aap bolein ge, usi mein jawab mile ga.',
};

export default function FullChatPage() {
  const [threads, setThreads] = useState<Thread[]>([
    { id: 't-1', title: 'New conversation', messages: [INITIAL_MSG] },
  ]);
  const [activeId, setActiveId] = useState('t-1');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const activeThread = threads.find((t) => t.id === activeId) || threads[0];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.messages.length, loading]);

  function startNewChat() {
    const id = `t-${Date.now()}`;
    setThreads((prev) => [{ id, title: 'New conversation', messages: [INITIAL_MSG] }, ...prev]);
    setActiveId(id);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const nextMessages: ChatMsg[] = [...activeThread.messages, { role: 'user', content: text }];
    const nextTitle = activeThread.title === 'New conversation' ? text.slice(0, 36) : activeThread.title;

    setThreads((prev) =>
      prev.map((t) => (t.id === activeThread.id ? { ...t, title: nextTitle, messages: nextMessages } : t))
    );
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history: nextMessages }),
      });
      const data = await res.json();
      const reply = data.reply || data.error || 'Please try again.';
      setThreads((prev) =>
        prev.map((t) =>
          t.id === activeThread.id ? { ...t, messages: [...nextMessages, { role: 'assistant', content: reply }] } : t
        )
      );
    } catch {
      setThreads((prev) =>
        prev.map((t) =>
          t.id === activeThread.id
            ? { ...t, messages: [...nextMessages, { role: 'assistant', content: 'Connection error, please retry.' }] }
            : t
        )
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-screen w-full bg-[#0b0b0e] text-zinc-100">
      {/* Left conversation rail (ChatGPT / Claude style) */}
      <aside className="hidden w-64 flex-col border-r border-zinc-800/80 bg-[#111116] p-3 md:flex">
        <div className="mb-3 flex items-center justify-between">
          <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white">
            <ArrowLeft className="h-3.5 w-3.5" /> Dashboard
          </Link>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
            <Sparkles className="h-3 w-3" /> NEXORA
          </span>
        </div>

        <button
          type="button"
          onClick={startNewChat}
          className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800"
        >
          <Plus className="h-4 w-4" /> New Chat
        </button>

        <div className="flex-1 space-y-1 overflow-y-auto">
          {threads.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveId(t.id)}
              className={`w-full truncate rounded-lg px-3 py-2 text-left text-xs transition ${
                t.id === activeThread.id ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
              }`}
            >
              {t.title}
            </button>
          ))}
        </div>
      </aside>

      {/* Main full-height conversation canvas */}
      <main className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-zinc-800/80 px-5 py-3">
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="text-xs text-zinc-400 hover:text-white md:hidden">
              &larr; Dashboard
            </Link>
            <h1 className="text-sm font-semibold text-white">NEXORA AI</h1>
            <span className="text-xs text-zinc-500">Matches your language automatically</span>
          </div>
          <button
            type="button"
            onClick={startNewChat}
            className="rounded-lg border border-zinc-700 px-3 py-1.5 text-xs text-zinc-200 hover:bg-zinc-800 md:hidden"
          >
            + New
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-6">
          <div className="mx-auto max-w-3xl space-y-5">
            {activeThread.messages.map((m, idx) => (
              <div key={idx} className={`flex items-start gap-3 ${m.role === 'user' ? 'justify-end' : ''}`}>
                {m.role === 'assistant' && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                    <Bot className="h-4 w-4" />
                  </div>
                )}
                <div
                  className={`max-w-[82%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'border border-zinc-800 bg-[#15151b] text-zinc-100'
                  }`}
                >
                  {m.content}
                </div>
                {m.role === 'user' && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-zinc-300">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <Loader2 className="h-4 w-4 animate-spin text-emerald-400" /> Typing...
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        </div>

        <form onSubmit={onSubmit} className="border-t border-zinc-800/80 bg-[#0b0b0e] p-4">
          <div className="mx-auto flex max-w-3xl items-center gap-2 rounded-2xl border border-zinc-700/80 bg-[#14141a] px-3 py-2 focus-within:border-emerald-500">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Message NEXORA AI in any language..."
              className="flex-1 bg-transparent px-2 py-1.5 text-sm text-white placeholder-zinc-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-400 disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" /> Send
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
