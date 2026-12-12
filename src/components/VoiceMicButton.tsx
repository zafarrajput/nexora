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

/**
 * VoiceMicButton
 *
 * Uses SpeechRecognition (webkit/SR) when available (HTTPS required by browser).
 * Falls back to MediaRecorder + audio capture when the speech API is absent.
 *
 * Behaviour:
 *  – Manual stop only: the user taps the button to stop; no auto‑restart loop.
 *  – Explicit error messages for NotAllowedError, audio‑capture, no‑speech.
 */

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
  const streamRef = useRef<MediaStream | null>(null);
  const manualStopRef = useRef(false);
  const accumulatedRef = useRef('');

  const reportStatus = useCallback((msg: string) => {
    onStatus?.(msg);
  }, [onStatus]);

  const stopAllTracks = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  const stopMic = useCallback(() => {
    manualStopRef.current = true;
    try { recRef.current?.stop(); } catch {}
    try { mediaRecorderRef.current?.stop(); } catch {}
    stopAllTracks();
    setListening(false);
    reportStatus('');
    if (accumulatedRef.current.trim()) {
      onTranscript(accumulatedRef.current.trim());
    }
  }, [onTranscript, reportStatus, stopAllTracks]);

  // ── SpeechRecognition path ──────────────────────────────────────────
  const startSpeechRecognition = useCallback(() => {
    const SR =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (!SR) return false;

    try {
      const rec: any = new SR();
      rec.lang = lang;
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      rec.onstart = () => {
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
          accumulatedRef.current = (
            accumulatedRef.current + ' ' + finalChunk
          )
            .replace(/\s+/g, ' ')
            .trim();
          onTranscript(accumulatedRef.current);
        }
        const livePreview = (
          accumulatedRef.current + ' ' + interimChunk
        )
          .replace(/\s+/g, ' ')
          .trim();
        if (livePreview && onInterim) onInterim(livePreview);
      };

      rec.onerror = (e: any) => {
        const err = e?.error || '';
        if (err === 'not-allowed') {
          stopMic();
          reportStatus(
            'Microphone access denied — check your browser/HTTPS permission settings.',
          );
        } else if (err === 'no-speech') {
          reportStatus('No speech detected — tap mic to try again.');
        } else if (err === 'audio-capture') {
          stopMic();
          reportStatus(
            'No microphone found — plug in a mic and check OS permissions.',
          );
        } else if (!manualStopRef.current) {
          reportStatus('Mic error: ' + err + ' — tap mic to retry.');
        }
      };

      rec.onend = () => {
        if (!manualStopRef.current) {
          setListening(false);
          if (accumulatedRef.current.trim()) {
            onTranscript(accumulatedRef.current.trim());
          }
        } else {
          setListening(false);
        }
        reportStatus('');
      };

      recRef.current = rec;
      rec.start();
      return true;
    } catch {
      return false;
    }
  }, [lang, onTranscript, onInterim, reportStatus, stopMic]);

  // ── MediaRecorder fallback path ─────────────────────────────────────
  const startMediaRecorderFallback = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setUsingFallback(true);
      setListening(true);
      reportStatus('Listening (audio)… tap mic to stop');

      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;

      const chunks: BlobPart[] = [];
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mr.onstop = () => {
        stopAllTracks();
        setListening(false);
        reportStatus('');
        if (accumulatedRef.current.trim()) {
          onTranscript(accumulatedRef.current.trim());
        } else {
          reportStatus(
            'Audio recorded but speech-to-text requires Chrome/Edge or HTTPS.',
          );
        }
      };

      mr.onerror = () => {
        stopMic();
        reportStatus('Audio recording error — tap mic to retry.');
      };

      mr.start(250);
    } catch (err: any) {
      setListening(false);
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        reportStatus(
          'Microphone access denied — check your browser/HTTPS permission settings.',
        );
      } else if (err?.name === 'NotFoundError') {
        reportStatus(
          'No microphone found — plug in a mic and check OS permissions.',
        );
      } else {
        reportStatus('Could not start microphone — tap mic to retry.');
      }
    }
  }, [onTranscript, reportStatus, stopMic, stopAllTracks]);

  // ── Toggle: manual stop only — no auto-restart loop ────────────────
  const toggleMic = useCallback(() => {
    if (listening) {
      stopMic();
      return;
    }

    manualStopRef.current = false;
    accumulatedRef.current = '';

    if (!startSpeechRecognition()) {
      startMediaRecorderFallback();
    }
  }, [listening, stopMic, startSpeechRecognition, startMediaRecorderFallback]);

  return (
    <button
      type="button"
      onClick={toggleMic}
      title={listening ? 'Stop recording' : 'Speak'}
      aria-label={listening ? 'Stop recording' : 'Speak'}
      aria-pressed={listening}
      data-fallback={usingFallback ? 'true' : undefined}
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
