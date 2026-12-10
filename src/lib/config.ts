/**
 * Shared app identity config. Kept free of SDK imports so both the browser
 * bundle and the edge middleware can import it safely.
 */
export const OWNER_EMAIL = (
  process.env.NEXT_PUBLIC_OWNER_EMAIL ?? 'owner@nexora.com'
).trim().toLowerCase();
