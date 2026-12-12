"use client";
import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { findNexoraTool, ToolMatch } from "@/lib/tool-router";

export default function VoiceSearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [lang, setLang] = useState<"en-US" | "ur-PK">("en-US");
  const [listening, setListening] = useState(false);
  const [status, setStatus] = useState("");
  const [match, setMatch] = useState<ToolMatch | null>(null);
  const recRef = useRef<any>(null);

  const runSearch = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setMatch(findNexoraTool(clean));
    setStatus("");
  };

  const toggleMic = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setStatus("Mic API not supported here; type your message and press Send.");
      return;
    }
    if (listening && recRef.current) {
      recRef.current.stop();
      setListening(false);
      return;
    }
    try {
      const rec = new SR();
      rec.lang = lang;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      rec.onstart = () => {
        setListening(true);
        setStatus(lang === "ur-PK" ? "بولیں... سن رہا ہوں" : "Listening...");
      };
      rec.onresult = (event: any) => {
        let transcript = "";
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setQuery(transcript);
        if (event.results[event.results.length - 1]?.isFinal) {
          runSearch(transcript);
        }
      };
      rec.onerror = (e: any) => {
        setListening(false);
        setStatus(e?.error === "not-allowed" ? "Allow microphone permission in browser." : "Mic error; try again.");
      };
      rec.onend = () => {
        setListening(false);
      };
      recRef.current = rec;
      rec.start();
    } catch {
      setListening(false);
      setStatus("Could not start mic.");
    }
  };

  return (
    <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-3.5 space-y-2.5">
      <div className="flex items-center justify-between text-[11px] text-zinc-400 px-1">
        <span>Ask NEXORA (Voice + Smart Tool Router)</span>
        <button
          type="button"
          onClick={() => setLang((prev) => (prev === "en-US" ? "ur-PK" : "en-US"))}
          className="px-2 py-0.5 rounded bg-zinc-800 text-amber-300 hover:bg-zinc-700"
        >
          {lang === "en-US" ? "EN / Mic" : "UR / Mic"}
        </button>
      </div>

      {/* ChatGPT / Gemini style input bar with inline Mic + Send */}
      <div className="flex items-center gap-1.5 rounded-2xl bg-zinc-950 border border-zinc-700 focus-within:border-amber-500 px-3 py-1.5">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && runSearch(query)}
          placeholder="Ask NEXORA or tap mic to speak (editing, render, meta lock)..."
          className="flex-1 bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none py-1.5"
        />

        <button
          type="button"
          onClick={toggleMic}
          aria-label="Toggle voice input"
          title={listening ? "Stop recording" : "Speak"}
          className={`h-9 w-9 rounded-xl flex items-center justify-center transition ${
            listening
              ? "bg-rose-600 text-white animate-pulse"
              : "text-zinc-300 hover:text-amber-400 hover:bg-zinc-800"
          }`}
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
            <path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2z" />
          </svg>
        </button>

        <button
          type="button"
          onClick={() => runSearch(query)}
          aria-label="Send"
          title="Send"
          className="h-9 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold flex items-center justify-center"
        >
          Send
        </button>
      </div>

      {status && <div className="text-xs text-amber-300 px-1">{status}</div>}

      {match && (
        <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="space-y-0.5 text-xs">
            <div className="text-amber-400 font-bold">
              Use: {match.name} ({match.route})
            </div>
            <div className="text-zinc-300">{match.reason}</div>
            <div className="text-emerald-300">Fix: {match.quickFix}</div>
          </div>
          <button
            type="button"
            onClick={() => router.push(match.route)}
            className="rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold px-4 py-2 text-xs shrink-0"
          >
            Open {match.name}
          </button>
        </div>
      )}
    </div>
  );
}