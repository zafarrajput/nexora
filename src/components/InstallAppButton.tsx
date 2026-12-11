'use client';

import { useEffect, useState } from 'react';
import { Download, CheckCircle2 } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function InstallAppButton() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [hint, setHint] = useState('');

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') setInstalled(true);
      setDeferredPrompt(null);
      return;
    }
    setHint('Chrome mein address bar ke install icon ya 3 dots se Install / Add to Home screen dabayein.');
  };

  if (installed) {
    return (
      <span className="btn-secondary inline-flex items-center gap-2">
        <CheckCircle2 size={16} className="text-success" /> Installed
      </span>
    );
  }

  return (
    <div className="flex flex-col items-start gap-1.5">
      <button type="button" onClick={handleInstall} className="btn-primary inline-flex items-center gap-2">
        <Download size={16} /> Install App
      </button>
      {hint ? <span className="text-xs text-muted">{hint}</span> : null}
    </div>
  );
}
