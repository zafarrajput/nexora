const DEFAULT_SITE_URL = 'https://nexora-mani-nu-16.vercel.app';

/**
 * Canonical public site URL for this deployment.
 * `NEXT_PUBLIC_SITE_URL` wins so preview/custom deployments can override it
 * without code changes; otherwise the NEXORA "mani" production domain is used.
 */
export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  return (configured || DEFAULT_SITE_URL).replace(/\/+$/, '');
}

export const SITE_URL = getSiteUrl();
export const SITE_HOST = SITE_URL.replace(/^https?:\/\//, '');
