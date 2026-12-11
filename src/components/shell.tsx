'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Swords,
  Clapperboard,
  Film,
  TrendingUp,
  Megaphone,
  ShieldCheck,
  Network,
  MessageSquare,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/lib/store';
import { OWNER_EMAIL } from '@/lib/supabase';
import { clearSessionCookies } from '@/lib/session';
import { NexoraLogo } from '@/components/brand/NexoraLogo';
import { LanguageSwitcher, useI18n } from '@/i18n/provider';

const NAV = [
  { href: '/dashboard', labelKey: 'nav_dashboard', fallback: 'Dashboard', icon: LayoutDashboard },
  { href: '/challenges', labelKey: 'nav_challenges', fallback: 'Challenges', icon: Swords },
  { href: '/content-studio', labelKey: 'nav_studio', fallback: 'Content Studio', icon: Clapperboard },
  { href: '/studio', labelKey: 'nav_post_suite', fallback: 'NEXORA Post-Suite', icon: Film },
  { href: '/growth-intelligence', labelKey: 'nav_growth', fallback: 'Growth Intelligence', icon: TrendingUp },
  { href: '/promotion-planner', labelKey: 'nav_promo', fallback: 'Promotion Planner', icon: Megaphone },
  { href: '/security', labelKey: 'nav_security', fallback: 'Security Center', icon: ShieldCheck },
  { href: '/mcn', labelKey: 'nav_mcn', fallback: 'MCN Hub', icon: Network },
  { href: '/whatsapp-bridge', labelKey: 'nav_whatsapp', fallback: 'WhatsApp Bridge', icon: MessageSquare },
] as const;

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useI18n();
  const user = useAppStore((s) => s.user);
  const signOut = useAppStore((s: any) => s.logout || s.signOut || (() => s.setUser?.(null)));
  const [drawerOpen, setDrawerOpen] = useState(false);

    React.useEffect(() => {
    if (!user?.email) return;
    const ping = () =>
      fetch('/api/whatsapp/heartbeat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email }),
      }).catch(() => {});
    ping();
    const id = setInterval(ping, 25000);
    return () => clearInterval(id);
  }, [user?.email]);

  const adminVisible =
    user?.role === 'owner' ||
    (user?.email && user.email.toLowerCase() === OWNER_EMAIL);

  const active = (href: string) =>
    pathname === href || pathname?.startsWith(href + '/');

  const navItems: Array<{ href: string; label: string; icon: any }> = [
    ...NAV.map((item) => ({
      href: item.href,
      label: t(item.labelKey, item.fallback),
      icon: item.icon,
    })),
    ...(adminVisible
      ? [{ href: '/admin', label: 'Owner Admin', icon: ShieldCheck }]
      : []),
  ];

  const handleSignOut = () => {
    clearSessionCookies();
    signOut();
    router.push('/login');
  };

  return (
    <div className="flex min-h-screen bg-background text-slate-100">
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-line bg-panel p-4 lg:flex">
        <div>
          <div className="mb-6 px-2">
            <Link href="/dashboard" className="inline-flex items-center">
              <NexoraLogo size="md" />
            </Link>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event('nexora:open-ask'))}
          className="mt-2 flex w-full items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 text-left text-sm font-medium text-emerald-300 transition hover:bg-emerald-500/20"
        >
          <span>Ask NEXORA AI</span>
          <span className="rounded-md bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold">LIVE</span>
        </button>
            <p className="mt-1 text-[11px] text-muted">Creator OS</p>
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setDrawerOpen(false)}
                className={cn('nav-link', active(item.href) && 'nav-link-active')}
              >
                <item.icon size={18} /> {item.label}
                {item.href === '/admin' && (
                  <span className="badge ml-auto bg-accent text-white">OWNER</span>
                )}
              </Link>
            ))}
          </nav>
        </div>

        <div className="space-y-3 border-t border-line pt-4">
          <div className="px-2">
            <p className="truncate text-xs font-semibold text-white">
              {user?.name || 'Creator'}
            </p>
            <p className="truncate text-[11px] text-muted">
              {user?.email || 'workspace@nexora.app'}
            </p>
            <span className="mt-1.5 inline-block rounded-full bg-accent/15 px-2.5 py-0.5 text-[10px] font-medium text-accent">
              {user?.role || 'creator'}
            </span>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-line px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-accent hover:text-white"
          >
            <LogOut size={15} /> {t('sign_out', 'Sign out')}
          </button>
        </div>
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 flex w-64 flex-col justify-between border-r border-line bg-panel p-4">
            <div>
              <div className="mb-6 flex items-center justify-between px-2">
                <NexoraLogo size="md" />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-lg p-1 text-muted hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>
              <nav className="space-y-1">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className={cn('nav-link', active(item.href) && 'nav-link-active')}
                  >
                    <item.icon size={18} /> {item.label}
                  </Link>
                ))}
              </nav>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-line px-3 py-2 text-xs font-medium text-slate-200"
            >
              <LogOut size={15} /> {t('sign_out', 'Sign out')}
            </button>
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-line bg-background/80 px-4 py-3 backdrop-blur lg:px-8">
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="rounded-xl border border-line p-2 text-slate-200"
            >
              <Menu size={18} />
            </button>
            <NexoraLogo size="md" />
          </div>
          <div className="ml-auto flex items-center gap-3 shrink-0">
            <span className="hidden text-xs text-muted sm:inline">
              {t('creator_workspace', 'Creator workspace')}
            </span>
            <LanguageSwitcher />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 lg:px-8 lg:pb-10">
          {children}
        </main>

        <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-panel/95 backdrop-blur lg:hidden">
          {navItems.slice(0, 4).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium',
                active(item.href) ? 'text-accent' : 'text-muted'
              )}
            >
              <item.icon size={20} />
              <span className="max-w-full truncate px-1">
                {item.label.split(' ')[0]}
              </span>
            </Link>
          ))}
          <Link
            href={adminVisible ? '/admin' : '/security'}
            className={cn(
              'flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium',
              (adminVisible ? active('/admin') : active('/security'))
                ? 'text-accent'
                : 'text-muted'
            )}
          >
            <ShieldCheck size={20} />
            <span className="max-w-full truncate px-1">
              {adminVisible ? 'Admin' : t('nav_security', 'Security').split(' ')[0]}
            </span>
          </Link>
        </nav>
      </div>
    </div>
  );
}
export const AppShell = Shell;

