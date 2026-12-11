'use client';

import { useEffect, useState } from 'react';
import { Download, CheckCircle2 } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

declare global {
  interface Window {
    __nexoraInstallPrompt?: BeforeInstallPromptEvent | null;
  }
}

export default function InstallAppButton({ className = 'btn-primary' }: { className?: string }) {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [hint, setHint] = useState('');

  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setInstalled(true);
      return;
    }

    if (window.__nexoraInstallPrompt) {
      setPromptEvent(window.__nexoraInstallPrompt);
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      const bip = e as BeforeInstallPromptEvent;
      window.__nexoraInstallPrompt = bip;
      setPromptEvent(bip);
      setHint('');
    };

    const onInstalled = () => {
      window.__nexoraInstallPrompt = null;
      setInstalled(true);
      setPromptEvent(null);
      setHint('');
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const handleInstall = async () => {
    const activePrompt = promptEvent || window.__nexoraInstallPrompt;
    if (activePrompt) {
      await activePrompt.prompt();
      const choice = await activePrompt.userChoice;
      if (choice.outcome === 'accepted') {
        window.__nexoraInstallPrompt = null;
        setInstalled(true);
        setPromptEvent(null);
      }
      return;
    }
    setHint('Live HTTPS link par Chrome address bar ke right side Install icon ya ⋮ -> Install NEXORA dabayein.');
  };

  if (installed) {
    return (
      <span className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm font-medium text-emerald-300">
        <CheckCircle2 size={16} /> App Installed
      </span>
    );
  }

  return (
    <div className="inline-flex flex-col items-start gap-1.5">
      <button type="button" onClick={handleInstall} className={className}>
        <Download size={16} /> Install App
      </button>
      {hint && <p className="max-w-xs text-xs text-muted">{hint}</p>}
    </div>
  );
}
