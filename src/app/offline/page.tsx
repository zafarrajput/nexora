import { WifiOff } from 'lucide-react';

export const metadata = { title: 'Offline' };

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="card max-w-sm text-center !py-10">
        <WifiOff size={36} className="mx-auto text-accent" />
        <h1 className="mt-4 text-xl font-bold">You&apos;re offline</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          NEXORA keeps your saved workspace on this device. Reconnect to sync, then carry on where you left off.
        </p>
      </div>
    </div>
  );
}
