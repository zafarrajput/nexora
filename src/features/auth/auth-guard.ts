'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/lib/store';

/** Client-side guard used by protected pages when Supabase Auth is not yet connected. */
export function useRequireUser() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  useEffect(() => {
    if (!user) router.replace('/login');
  }, [user, router]);
  return user;
}

/** Owner lock: role must be exactly 'owner'. Used in UI; enforced again in middleware + RLS. */
export function useRequireOwner() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const isOwner = user?.role === 'owner';
  useEffect(() => {
    if (!user) router.replace('/login');
    else if (!isOwner) router.replace('/dashboard?denied=owner-only');
  }, [user, isOwner, router]);
  return { user, isOwner };
}

export const isOwnerRole = (role?: string | null) => role === 'owner';
