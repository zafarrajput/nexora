"use client";
import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { findNexoraTool, ToolMatch } from "@/lib/tool-router";
export default function VoiceSearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [listening, setListening] = useState(false);
  const [match, setMatch] = useState<ToolMatch | null>(null);
  const recRef = useRef<any>(null);
  const runSearch = (t: string) => { if (t.trim()) setMatch(findNexoraTool(t)); };
  const toggleMic = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { setMatch(findNexoraTool(query || "content hq")); return; }
    if (listening && recRef.current) { recRef.current.stop(); setListening(false); return; }
    const rec = new SR();
    rec.lang = "en-US";
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    rec.onresult = (e: any) => { const s = e?.results?.[0]?.[0]?.transcript || ""; setQuery(s); runSearch(s); };
    recRef.current = rec; rec.start();
  };
  return (
    <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-4 space-y-3">
      <div className="flex flex-col sm:flex-row gap-2">
        <input value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === "Enter" && runSearch(query)} placeholder="Speak or ask: editing, video render, meta lock..." className="flex-1 rounded-xl bg-zinc-950 border border-zinc-700 px-3.5 py-2.5 text-sm text-white" />
        <button type="button" onClick={toggleMic} className={`rounded-xl px-4 py-2.5 text-sm font-semibold border ${listening ? "bg-rose-600 text-white" : "bg-zinc-950 border-zinc-700 text-amber-400"}`}>{listening ? "Listening..." : "Mic"}</button>
        <button type="button" onClick={() => runSearch(query)} className="rounded-xl bg-amber-500 text-zinc-950 font-bold px-4 py-2.5 text-sm">Find & Solve</button>
      </div>
      {match && (
        <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="space-y-1 text-xs"><div className="text-amber-400 font-bold">Use: {match.name} ({match.route})</div><div className="text-zinc-300">{match.reason}</div><div className="text-emerald-300">Fix: {match.quickFix}</div></div>
          <button type="button" onClick={() => router.push(match.route)} className="rounded-xl bg-emerald-500 text-zinc-950 font-bold px-4 py-2 text-xs">Open {match.name}</button>
        </div>
      )}
    </div>
  );
}