'use client';

import React, { useRef, useState, useCallback } from 'react';
import { Mic, MicOff } from 'lucide-react';

interface VoiceMicButtonProps {
  onTranscript: (text: string) => void;
  onInterim?: (text: string) => void;
  onStatus?: (msg: string) => void;
  lang?: string;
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
  const [usingFallback, setUsingFallback] = useState(false);

  const recRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const manualStopRef = useRef(false);
  const accumulatedRef = useRef('');

  const reportStatus = useCallback(
    (msg: string) => {
      onStatus?.(msg);
    },
    [onStatus],
  );

  const releaseMedia = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {}
    }
    mediaRecorderRef.current = null;

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  const stopMic = useCallback(
    (clearStatus = true) => {
      manualStopRef.current = true;
      try {
        recRef.current?.stop();
      } catch {}
      recRef.current = null;

      releaseMedia();
      setListening(false);
      setUsingFallback(false);
      if (clearStatus) reportStatus('');
    },
    [releaseMedia, reportStatus],
  );

  const startMediaRecorderFallback = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm';

      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        chunksRef.current = [];
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;

        if (!blob.size) return;
        reportStatus('Transcribing audio…');

        try {
          const form = new FormData();
          form.append('audio', blob, 'voice.webm');
          form.append('lang', lang);

          const res = await fetch('/api/transcribe', {
            method: 'POST',
            body: form,
          });
          if (!res.ok) {
            reportStatus('Voice transcription unavailable — type your message.');
            return;
          }
          const data = await res.json();
          if (data?.text) {
            accumulatedRef.current = data.text.trim();
            onTranscript(accumulatedRef.current);
            reportStatus('');
          }
        } catch (err) {
          console.error('[VoiceMicButton] fallback error:', err);
          reportStatus('Could not transcribe audio.');
        }
      };

      recorder.start();
      setListening(true);
      setUsingFallback(true);
      reportStatus('Recording (fallback)… tap mic again to stop');
    } catch (err: any) {
      console.error('[VoiceMicButton] getUserMedia error:', err?.name, err?.message);
      setListening(false);
      if (err?.name === 'NotAllowedError') {
        reportStatus('Microphone access denied — check browser/HTTPS permission.');
      } else if (err?.name === 'NotFoundError') {
        reportStatus('No microphone found.');
      } else {
        reportStatus('Microphone error — check device settings.');
      }
    }
  }, [lang, onTranscript, reportStatus]);

  const startSpeechRecognition = useCallback(() => {
    const SR =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (!SR) return false;

    try {
      try {
        recRef.current?.stop();
      } catch {}

      const rec: any = new SR();
      rec.lang = lang;
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      recRef.current = rec;

      rec.onstart = () => {
        console.log('[VoiceMicButton] SR started, lang:', rec.lang);
        setListening(true);
        setUsingFallback(false);
        reportStatus('Listening… tap mic again to stop');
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
          accumulatedRef.current = `${accumulatedRef.current} ${finalChunk}`
            .replace(/\s+/g, ' ')
            .trim();
          onTranscript(accumulatedRef.current);
        }
        const preview = `${accumulatedRef.current} ${interimChunk}`
          .replace(/\s+/g, ' ')
          .trim();
        if (preview) onInterim?.(preview);
      };

      rec.onerror = (e: any) => {
        const err = e?.error || '';
        console.warn('[VoiceMicButton] SR error:', err);
        if (err === 'not-allowed') {
          stopMic(false);
          reportStatus('Microphone access denied — check browser/HTTPS permission.');
        } else if (err === 'audio-capture') {
          stopMic(false);
          reportStatus('No microphone found — check OS/browser input device.');
        } else if (err === 'no-speech') {
          reportStatus('No speech detected — keep speaking or tap mic to stop.');
        } else if (!manualStopRef.current) {
          stopMic(false);
          void startMediaRecorderFallback();
        }
      };

      rec.onend = () => {
        console.log('[VoiceMicButton] SR ended, manualStop:', manualStopRef.current);
        if (manualStopRef.current) {
          setListening(false);
          return;
        }
        setListening(false);
      };

      rec.start();
      return true;
    } catch (err) {
      console.error('[VoiceMicButton] SR init error:', err);
      return false;
    }
  }, [lang, onInterim, onTranscript, reportStatus, startMediaRecorderFallback, stopMic]);

  const handleToggle = useCallback(() => {
    if (listening) {
      stopMic(true);
      return;
    }
    manualStopRef.current = false;
    accumulatedRef.current = '';
    if (!startSpeechRecognition()) {
      void startMediaRecorderFallback();
    }
  }, [listening, startMediaRecorderFallback, startSpeechRecognition, stopMic]);

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={listening}
      title={listening ? 'Stop microphone' : 'Start microphone'}
      className={`inline-flex items-center justify-center rounded-full p-2 transition ${
        listening
          ? 'bg-red-600 text-white'
          : usingFallback
            ? 'bg-amber-600 text-white'
            : 'bg-zinc-800 text-zinc-100 hover:bg-zinc-700'
      } ${className}`}
    >
      {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
    </button>
  );
}

