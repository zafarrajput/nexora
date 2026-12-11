'use client';
import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
}

export function ServiceWorkerRegister() {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js', { updateViaCache: 'none' })
        .then((reg) => reg.update().catch(() => undefined))
        .catch(() => undefined);
    }
  }, []);
  return null;
}

export function InstallPrompt() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (localStorage.getItem('nexora-install-dismissed') === '1') setDismissed(true);
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    const installed = () => setDeferred(null);
    window.addEventListener('appinstalled', installed);
    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      window.removeEventListener('appinstalled', installed);
    };
  }, []);

  if (!deferred || dismissed) return null;

  const install = async () => {
    await deferred.prompt();
    await deferred.userChoice;
    setDeferred(null);
  };
  const dismiss = () => {
    localStorage.setItem('nexora-install-dismissed', '1');
    setDismissed(true);
  };

  return (
    <div className="fixed inset-x-4 bottom-24 z-50 mx-auto max-w-md rounded-2xl border border-accent/40 bg-surface2 p-4 shadow-glow md:inset-x-auto md:right-6 md:bottom-6">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-white">
          <Download size={20} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-foreground">Install NEXORA on this device</p>
          <p className="mt-0.5 text-sm text-muted">Native-app experience on Android &amp; desktop - works offline, no app-store download needed.</p>
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={install} className="btn-primary">Install app</button>
            <button type="button" onClick={dismiss} className="btn-secondary">Not now</button>
          </div>
        </div>
        <button type="button" onClick={dismiss} aria-label="Dismiss" className="text-muted hover:text-foreground">
          <X size={18} />
        </button>
      </div>
    </div>
  );
}
