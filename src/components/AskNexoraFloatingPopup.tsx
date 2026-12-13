'use client';
import VoiceMicButton from '@/components/VoiceMicButton';

import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Sparkles, Bot, User, Loader2 } from 'lucide-react';

interface Msg {
  role: 'user' | 'assistant';
  content: string;
}

// Detect Arabic-script (Urdu included) and Hebrew text so bubbles/input render with the
// correct bidi direction instead of forcing LTR reordering of Urdu punctuation.
function isRtlText(text: string): boolean {
  let rtl = 0;
  let ltr = 0;
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    if (
      (code >= 0x0590 && code <= 0x08ff) || // Hebrew + Arabic/Urdu blocks
      (code >= 0xfb1d && code <= 0xfdfd) || // Arabic presentation forms A
      (code >= 0xfe70 && code <= 0xfefc) // Arabic presentation forms B
    ) {
      rtl += 1;
    } else if ((code >= 0x41 && code <= 0x5a) || (code >= 0x61 && code <= 0x7a) || (code >= 0xc0 && code <= 0x24f)) {
      ltr += 1;
    }
  }
  return rtl > ltr;
}

const RTL_TEXT_STYLE: React.CSSProperties = {
  unicodeBidi: 'isolate',
  fontFamily: "'Noto Nastaliq Urdu', 'Jameel Noori Nastaleeq', 'Segoe UI', Tahoma, sans-serif",
  lineHeight: 1.9,
};

const LTR_TEXT_STYLE: React.CSSProperties = { unicodeBidi: 'isolate' };

export default function AskNexoraFloatingPopup() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: 'assistant',
      content: 'Hi! What would you like to work on or solve today?',
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);
  const messagesRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => { if (open && messagesRef.current) { messagesRef.current.scrollTop = messagesRef.current.scrollHeight; } }, [messages, loading, open]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const next: Msg[] = [...messages, { role: 'user', content: text }];
    setMessages(next);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history: messages.slice(-8) }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.reply || data.error || 'Please try again.' },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Connection error — please try again.' },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Ask NEXORA AI"
        className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-3 text-sm font-semibold text-zinc-950 shadow-2xl transition hover:bg-emerald-400"
      >
        {open ? <X className="h-4 w-4" /> : <MessageSquare className="h-4 w-4" />}
        <span>{open ? 'Close' : 'Ask AI'}</span>
      </button>

      {open && (
        <div style={{ position: "fixed", bottom: "84px", right: "20px" }} className="nexora-card-still z-50 flex h-[480px] w-[92vw] max-w-md flex-col overflow-hidden nexora-card-still rounded-2xl border border-zinc-800 bg-[#101014] text-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-400" />
              <div>
                <div className="text-xs font-bold">Ask NEXORA AI</div>
                <div className="text-[10px] text-zinc-400">Roman Urdu & English • Self-Evolving</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div ref={messagesRef} className="flex-1 space-y-3 overflow-y-auto overscroll-contain p-4">
            {messages.map((m, idx) => {
              const rtl = isRtlText(m.content);
              return (
                <div key={idx} className={`flex items-start gap-2 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                      m.role === 'user' ? 'bg-blue-500/20 text-blue-300' : 'bg-emerald-500/20 text-emerald-300'
                    }`}
                  >
                    {m.role === 'user' ? <User className="h-3 w-3" /> : <Bot className="h-3 w-3" />}
                  </div>
                  <div
                    dir={rtl ? 'rtl' : 'ltr'}
                    lang={rtl ? 'ur' : undefined}
                    style={rtl ? RTL_TEXT_STYLE : LTR_TEXT_STYLE}
                    className={`max-w-[82%] whitespace-pre-wrap break-words rounded-2xl px-3 py-2 text-xs leading-relaxed ${
                      rtl ? 'text-right' : 'text-left'
                    } ${m.role === 'user' ? 'bg-blue-600 text-white' : 'border border-zinc-800 bg-zinc-900 text-zinc-200'}`}
                  >
                    {m.content}
                  </div>
                </div>
              );
            })}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-400" /> Thinking...
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-zinc-800 p-3">
            <input
              type="text"
              dir="auto"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Apni baat ya pareshani likhein..."
              className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
            />
            <VoiceMicButton onInterim={(t) => setInput(t)} onTranscript={(t) => setInput(t)} />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="nexora-item-motion inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-400 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" /> Send
            </button>
          </form>
        </div>
      )}
    </>
  );
}










