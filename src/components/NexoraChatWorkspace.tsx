'use client';
import VoiceMicButton from '@/components/VoiceMicButton';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Send, Sparkles, Bot, User, Loader2, Trash2, Mic, MicOff, ArrowUpRight } from 'lucide-react';
import { findNexoraTool, shouldAutoRedirect, ToolMatch } from '@/lib/tool-router';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  toolMatch?: ToolMatch;
}

export default function NexoraChatWorkspace() {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: 'Hi! Speak or type your problem, or tell me what you want to create (e.g. "editing karni hai", "video render", "meta lock").',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [micLang, setMicLang] = useState<'ur-PK' | 'en-US'>('ur-PK');
  const [micHint, setMicHint] = useState('');
  const [pendingRedirect, setPendingRedirect] = useState<{ route: string; name: string } | null>(null);
  const recRef = useRef<any>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const chatListRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }, [messages]);
  useEffect(() => { if (!pendingRedirect) return; const t = setTimeout(() => router.push(pendingRedirect.route), 700); return () => clearTimeout(t); }, [pendingRedirect, router]);

  const toggleMic = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setMicHint('Voice input requires Chrome or Edge.');
      return;
    }
    if (listening && recRef.current) {
      recRef.current.stop();
      setListening(false);
      return;
    }
    try {
      const rec = new SR();
      rec.lang = micLang;
      rec.interimResults = true;
      rec.onstart = () => {
        setListening(true);
        setMicHint(micLang === 'ur-PK' ? 'بولیں... سن رہا ہوں' : 'Listening...');
      };
      rec.onresult = (e: any) => {
        let text = '';
        for (let i = 0; i < e.results.length; i++) {
          text += e.results[i][0].transcript;
        }
        setInput(text);
      };
      rec.onerror = (e: any) => {
        setListening(false);
        setMicHint(e?.error === 'not-allowed' ? 'Allow microphone access in browser.' : 'Mic stopped; try again.');
      };
      rec.onend = () => {
        setListening(false);
        setMicHint('');
      };
      recRef.current = rec;
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const handleSend = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || loading) return;

    const matchedTool = findNexoraTool(text);
    const nextMessages: Message[] = [...messages, { role: 'user', content: text }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          messages: nextMessages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      const reply =
        data?.reply ||
        data?.message ||
        data?.response ||
        `Recommended NEXORA Tool: ${matchedTool.name} (${matchedTool.route}) — ${matchedTool.reason} | Quick Fix: ${matchedTool.quickFix}`;

      const targetRoute = data?.redirectTo || (shouldAutoRedirect(text) ? matchedTool.route : null); const targetName = data?.toolLabel || matchedTool.name; setMessages((prev) => [...prev, { role: 'assistant', content: String(reply), toolMatch: targetRoute ? { ...matchedTool, route: targetRoute, name: targetName } : matchedTool }]); if (targetRoute) setPendingRedirect({ route: targetRoute, name: targetName });
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `Use ${matchedTool.name} (${matchedTool.route}): ${matchedTool.reason} — Fix: ${matchedTool.quickFix}`,
          toolMatch: matchedTool,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="nexora-card-still rounded-2xl bg-zinc-950 border border-zinc-800 overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between gap-2 bg-zinc-900/60">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="text-sm font-bold text-white">Ask NEXORA AI - Live Problem Solver</div>
            <div className="text-[11px] text-zinc-400">
              Voice + Text in Urdu & English • Auto-routes to the exact NEXORA tool
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMicLang((l) => (l === 'ur-PK' ? 'en-US' : 'ur-PK'))}
            className="text-[11px] px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-700 text-emerald-300 hover:border-amber-500"
          >
            Mic: {micLang === 'ur-PK' ? 'UR' : 'EN'}
          </button>
          <button
            type="button"
            onClick={() => setMessages([messages[0]])}
            title="Clear chat"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="p-4 space-y-3 max-h-[380px] overflow-y-auto overscroll-contain">
        {messages.map((m, idx) => (
          <div key={idx} className={`flex gap-2.5 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {m.role === 'assistant' && (
              <div className="h-7 w-7 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                <Bot className="w-4 h-4" />
              </div>
            )}
            <div
              className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm space-y-2 ${
                m.role === 'user'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-zinc-900 border border-zinc-800 text-zinc-100'
              }`}
            >
              <div className='whitespace-pre-wrap leading-relaxed'>{m.content}</div>{m.role === 'assistant' && m.toolMatch && (<button type='button' onClick={() => { setPendingRedirect(null); router.push(m.toolMatch!.route); }} className='inline-flex items-center gap-1 text-xs font-semibold text-emerald-300 hover:text-emerald-200 underline underline-offset-2'>Open {m.toolMatch.name} <ArrowUpRight className='w-3.5 h-3.5' /></button>)}
              
            </div>
            {m.role === 'user' && (
              <div className="h-7 w-7 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-300 shrink-0 mt-0.5">
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-400" /> Solving...
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Inline Input + Mic + Send Bar */}
      <div className="p-3 border-t border-zinc-800 bg-zinc-900/40 space-y-1.5">
        {pendingRedirect && (<div className='flex items-center justify-between text-xs bg-emerald-950/70 border border-emerald-700/60 text-emerald-200 rounded-lg px-2.5 py-1.5'><span>Redirecting to {pendingRedirect.name}...</span><button type='button' onClick={() => setPendingRedirect(null)} className='underline font-semibold'>Cancel</button></div>)}{micHint && <div className='text-xs text-emerald-300 px-1'>{micHint}</div>}
        <div className="flex items-center gap-2">
          <div className="flex-1 flex items-center rounded-xl bg-zinc-950 border border-zinc-700 focus-within:border-emerald-500 px-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Apni baat, pareshani, ya sawal yahan likhein ya mic dabayein..."
              className="flex-1 bg-transparent py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none"
            />
          </div>
          <VoiceMicButton lang={micLang} onInterim={(t) => setInput(t)} onStatus={(msg) => setMicHint(msg)} onTranscript={(t) => setInput(t)} />
          <button
            type="button"
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold px-4 py-2.5 text-sm"
          >
            <Send className="w-4 h-4" /> Send
          </button>
        </div>
      </div>
    </div>
  );
}









