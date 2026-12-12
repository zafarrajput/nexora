'use client';

import React, { useRef, useState } from 'react';
import { Mic, MicOff } from 'lucide-react';

interface VoiceMicButtonProps {
  onTranscript: (text: string) => void;
  onInterim?: (text: string) => void;
  onStatus?: (msg: string) => void;
  lang?: 'ur-PK' | 'en-US';
  className?: string;
}

export default function VoiceMicButton({
  onTranscript,
  onInterim,
  onStatus,
  lang = 'ur-PK',
  className = '',
}: VoiceMicButtonProps) {
  const [listening, setListening] = useState(false);
  const recRef = useRef<any>(null);
  const manualStopRef = useRef(false);
  const accumulatedRef = useRef('');

  const reportStatus = (msg: string) => {
    onStatus?.(msg);
  };

  const stopMic = () => {
    manualStopRef.current = true;
    try {
      recRef.current?.stop();
    } catch {}
    setListening(false);
    reportStatus('');
    if (accumulatedRef.current.trim()) {
      onTranscript(accumulatedRef.current.trim());
    }
  };

  const startRecognition = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      reportStatus('Voice input requires Chrome or Edge.');
      return;
    }

    try {
      const rec = new SR();
      rec.lang = lang;
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      rec.onstart = () => {
        setListening(true);
        reportStatus(lang === 'ur-PK' ? 'بول رہا ہے... ختم کرنے کے لیے مائیک دوبارہ دبائیں' : 'Listening... tap mic again to stop');
      };

      rec.onresult = (event: any) => {
        let finalChunk = '';
        let interimChunk = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const piece = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) finalChunk += piece + ' ';
          else interimChunk += piece;
        }
        if (finalChunk.trim()) {
          accumulatedRef.current = (accumulatedRef.current + ' ' + finalChunk).replace(/\s+/g, ' ').trim();
          onTranscript(accumulatedRef.current);
        }
        const livePreview = (accumulatedRef.current + ' ' + interimChunk).replace(/\s+/g, ' ').trim();
        if (livePreview && onInterim) onInterim(livePreview);
      };

      rec.onerror = (e: any) => {
        if (e?.error === 'not-allowed') {
          manualStopRef.current = true;
          setListening(false);
          reportStatus('Microphone blocked (not-allowed) — check site/Chrome mic permission.');
        } else if (e?.error === 'no-speech' && !manualStopRef.current) {
          return;
        } else if (!manualStopRef.current) {
          reportStatus('Mic error: ' + (e?.error || 'stopped') + ' — tap mic to retry.');
        }
      };

      rec.onend = () => {
        if (!manualStopRef.current) {
          try {
            rec.start();
            return;
          } catch {}
        }
        setListening(false);
        reportStatus('');
      };

      recRef.current = rec;
      rec.start();
    } catch {
      setListening(false);
      reportStatus('Could not start mic.');
    }
  };

  const toggleMic = () => {
    if (listening) {
      stopMic();
      return;
    }
    manualStopRef.current = false;
    accumulatedRef.current = '';
    startRecognition();
  };

  return (
    <button
      type="button"
      onClick={toggleMic}
      title={listening ? 'Stop recording' : 'Speak (Urdu / English)'}
      aria-label={listening ? 'Stop recording' : 'Speak'}
      className={`inline-flex items-center justify-center rounded-xl px-3 py-2.5 border transition shrink-0 ${
        listening
          ? 'bg-rose-600 border-rose-500 text-white animate-pulse'
          : 'bg-zinc-900 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/15'
      } ${className}`}
    >
      {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
    </button>
  );
}