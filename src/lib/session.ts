import { OWNER_EMAIL } from '@/lib/config';

/**
 * Edge cookies that mirror the local session for middleware. The browser sets
 * them at sign-in (before navigation) and the (app) layout re-syncs them, so
 * the middleware never races the first post-login navigation.
 */
export function setSessionCookies(email: string, role: string) {
  const maxAge = 60 * 60 * 24 * 7; // 7 days, matches the documented session rule
  document.cookie = `nexora_email=${encodeURIComponent(email)}; path=/; max-age=${maxAge}; SameSite=Lax`;
  document.cookie = `nexora_role=${encodeURIComponent(role)}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

export function clearSessionCookies() {
  localStorage.removeItem('nexora-session-email');
  document.cookie = 'nexora_email=; path=/; max-age=0; SameSite=Lax';
  document.cookie = 'nexora_role=; path=/; max-age=0; SameSite=Lax';
}

/** Role derived from the configured owner identity — owner is granted only to that email. */
export function roleForEmail(email: string): 'owner' | 'creator' {
  return email.trim().toLowerCase() === OWNER_EMAIL ? 'owner' : 'creator';
}
