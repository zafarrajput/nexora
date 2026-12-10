'use client';
import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { Shell } from '@/components/shell';
import { useAppStore } from '@/lib/store';
import { setSessionCookies } from '@/lib/session';

export default function AppLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const login = useAppStore((s) => s.login);

  useEffect(() => {
    if (!user) {
      const saved = typeof window !== 'undefined' ? localStorage.getItem('nexora-session-email') : null;
      if (saved) login(saved);
      else router.replace('/login');
      return;
    }
    localStorage.setItem('nexora-session-email', user.email);
    setSessionCookies(user.email, user.role);
  }, [user, login, router]);

  if (!user) return null;
  return <Shell>{children}</Shell>;
}
