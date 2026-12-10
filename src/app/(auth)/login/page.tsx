'use client';
import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { getSupabase, isSupabaseConfigured, OWNER_EMAIL } from '@/lib/supabase';
import { setSessionCookies } from '@/lib/session';

export default function LoginPage() {
  const router = useRouter();
  const login = useAppStore((s) => s.login);
  const [email, setEmail] = useState('creator@nexora.com');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const supabase = getSupabase();
      if (supabase && isSupabaseConfigured) {
        const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (authError) throw new Error(authError.message);
      }
      const user = login(email);
      setSessionCookies(user.email, user.role);
      router.push(user.role === 'owner' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card !p-7">
      <h1 className="text-2xl font-bold">Welcome back</h1>
      <p className="mt-1 text-sm text-muted">Sign in to your creator workspace.</p>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" placeholder="you@example.com" autoComplete="email" />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="input-field" placeholder="••••••••" autoComplete="current-password" />
        </div>
        {error && <p role="alert" className="rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
        <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
      <p className="mt-4 text-center text-sm text-muted">
        New to NEXORA? <Link href="/signup" className="font-medium text-accent hover:underline">Create an account</Link>
      </p>
      <div className="mt-5 flex items-start gap-2 rounded-xl bg-surface px-3 py-2.5 text-xs leading-relaxed text-muted">
        <ShieldCheck size={15} className="mt-0.5 shrink-0 text-accent" />
        <span>
          {isSupabaseConfigured
            ? 'Connected to Supabase Auth. Owner access is granted only to the configured owner email.'
            : `Local demo mode — Supabase keys are not configured yet. Signing in as ${OWNER_EMAIL} opens the owner-only Admin Control Panel.`}
        </span>
      </div>
    </section>
  );
}
