'use client';

import React, { useEffect, useState } from 'react';
import { Download, CheckCircle2 } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    __nexoraDeferredPrompt?: BeforeInstallPromptEvent | null;
  }
}

interface InstallAppButtonProps {
  className?: string;
  label?: string;
}

export default function InstallAppButton({
  className = '',
  label = 'Install App',
}: InstallAppButtonProps) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [hint, setHint] = useState('');

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) {
      setIsInstalled(true);
      return;
    }

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
    }

    const syncPrompt = () => {
      if (window.__nexoraDeferredPrompt) {
        setDeferredPrompt(window.__nexoraDeferredPrompt);
        setHint('');
      }
    };

    syncPrompt();

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      const ev = e as BeforeInstallPromptEvent;
      window.__nexoraDeferredPrompt = ev;
      setDeferredPrompt(ev);
      setHint('');
    };

    const onAppInstalled = () => {
      setIsInstalled(true);
      window.__nexoraDeferredPrompt = null;
      setDeferredPrompt(null);
      setHint('');
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const handleInstallClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    const promptEvent = deferredPrompt || window.__nexoraDeferredPrompt;
    if (!promptEvent) {
      const hasSw = 'serviceWorker' in navigator ? 'SW:ok' : 'SW:no';
      setHint(`Browser prompt not fired (${hasSw}). Use the Install icon in the address bar or Chrome Menu > Cast, save, and share > Install page as app.`);
      return;
    }

    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice.outcome === 'accepted') {
      setIsInstalled(true);
      setHint('');
    }
    window.__nexoraDeferredPrompt = null;
    setDeferredPrompt(null);
  };

  return (
    <div className="inline-flex flex-col items-start">
      <button
        type="button"
        onClick={handleInstallClick}
        disabled={isInstalled}
        className={
          className ||
          'inline-flex items-center gap-2 rounded-xl bg-[#6d5dfc] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5c4cf0] disabled:opacity-75'
        }
      >
        {isInstalled ? <CheckCircle2 size={16} /> : <Download size={16} />}
        {isInstalled ? 'Installed' : label}
      </button>
      {hint && <span className="mt-1 max-w-md text-[11px] text-amber-300">{hint}</span>}
    </div>
  );
}
