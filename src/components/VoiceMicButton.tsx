'use client';

import React, { useRef, useState } from 'react';
import { Mic, MicOff } from 'lucide-react';

interface VoiceMicButtonProps {
  onTranscript: (text: string) => void;
  onInterim?: (text: string) => void;
  lang?: 'ur-PK' | 'en-US';
  className?: string;
}

export default function VoiceMicButton({
  onTranscript,
  onInterim,
  lang = 'ur-PK',
  className = '',
}: VoiceMicButtonProps) {
  const [listening, setListening] = useState(false);
  const recRef = useRef<any>(null);

  const stopMic = () => {
    try {
      recRef.current?.stop();
    } catch {}
    setListening(false);
  };

  const toggleMic = async () => {
    if (listening) {
      stopMic();
      return;
    }

    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      alert('Voice input is not supported in this browser. Please use Chrome or Edge.');
      return;
    }

    try {
      if (navigator?.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((t) => t.stop());
      }
    } catch {
      alert('Microphone permission is blocked. Click the lock/tune icon in the address bar and set Microphone to Allow.');
      return;
    }

    try {
      const rec = new SR();
      rec.lang = lang;
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      rec.onstart = () => setListening(true);
      rec.onresult = (event: any) => {
        let finalText = '';
        let interimText = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const chunk = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) finalText += chunk;
          else interimText += chunk;
        }
        if (interimText && onInterim) onInterim(interimText);
        if (finalText.trim()) onTranscript(finalText.trim());
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => setListening(false);

      recRef.current = rec;
      rec.start();
    } catch {
      setListening(false);
    }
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