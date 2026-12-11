'use client';

import React, { useEffect, useState } from 'react';
import { Download, CheckCircle2, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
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
  const [statusText, setStatusText] = useState('');
  const [showManualHint, setShowManualHint] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) {
      setIsInstalled(true);
      return;
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowManualHint(false);
      setStatusText('NEXORA installed.');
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

    if (isInstalled) {
      setStatusText('Already installed on this device.');
      return;
    }

    if (deferredPrompt) {
      setStatusText('Starting installation...');
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setIsInstalled(true);
        setStatusText('Installed.');
        setShowManualHint(false);
      } else {
        setStatusText('Installation cancelled.');
      }
      setDeferredPrompt(null);
      return;
    }

    setShowManualHint(true);
    setStatusText('Browser prompt not ready yet — use manual install steps below.');
  };

  return (
    <div className="relative inline-flex flex-col items-start">
      <button
        type="button"
        onClick={handleInstallClick}
        className={
          className ||
          'inline-flex items-center gap-2 rounded-xl bg-[#6d5dfc] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5c4cf0]'
        }
      >
        {isInstalled ? <CheckCircle2 size={16} /> : <Download size={16} />}
        {isInstalled ? 'Installed' : label}
      </button>

      {statusText && (
        <span className="mt-1 text-[11px] text-slate-300">{statusText}</span>
      )}

      {showManualHint && !isInstalled && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#121624] p-5 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-sm font-bold">Install NEXORA App</h3>
              <button
                type="button"
                onClick={() => setShowManualHint(false)}
                className="rounded-lg p-1 text-slate-300 hover:bg-white/10"
              >
                <X size={16} />
              </button>
            </div>
            <ul className="mt-3 space-y-2 text-xs text-slate-300">
              <li>• Chrome / Edge (PC): Address bar ke install icon ya menu (⋮) → Install NEXORA.</li>
              <li>• Note: Agar native popup na aaye to DevTools → Application → Manifest/Service Workers check karein.</li>
              <li>• Android Chrome: Menu (⋮) → Add to Home screen / Install app.</li>
              <li>• iPhone Safari: Share → Add to Home Screen.</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

