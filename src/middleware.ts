import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const rateBucket = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 60_000;
const MAX_API_REQUESTS_PER_MIN = 120;

function isSuspiciousPayload(url: string): boolean {
  const decoded = decodeURIComponent(url || '');
  return /(<script|javascript:|union\s+select|drop\s+table|\.\.\/)/i.test(decoded);
}

export function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname;

  // Allow public PWA assets without friction
  if (
    pathname === '/manifest.webmanifest' ||
    pathname === '/sw.js' ||
    pathname.startsWith('/icon-')
  ) {
    return NextResponse.next();
  }

  // Block obvious XSS / SQLi / path-traversal probes immediately
  if (isSuspiciousPayload(req.nextUrl.search)) {
    return NextResponse.json(
      { ok: false, blocked: true, reason: 'Malicious request signature blocked by NEXORA Guard' },
      { status: 403 }
    );
  }

  // Rate-limit API endpoints against brute-force & flood attacks
  if (pathname.startsWith('/api/')) {
    const ip =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('x-real-ip') ||
      'unknown';
    const now = Date.now();
    const record = rateBucket.get(ip);

    if (!record || now > record.resetAt) {
      rateBucket.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    } else {
      record.count += 1;
      if (record.count > MAX_API_REQUESTS_PER_MIN) {
        return NextResponse.json(
          { ok: false, rateLimited: true, message: 'Too many requests. Please slow down.' },
          { status: 429, headers: { 'Retry-After': '60' } }
        );
      }
    }
  }

  const res = NextResponse.next();
  const shieldCookie = req.cookies.get('nexora_shield_mode')?.value || 'NORMAL_ACTIVE';
  res.headers.set('x-nexora-shield-mode', shieldCookie);
  res.headers.set('x-nexora-guard', 'active');

  if (shieldCookie === 'SAFE_ZONE' && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    if (!pathname.startsWith('/api/security/shield') && !pathname.startsWith('/api/intelligence/learn')) {
      return NextResponse.json(
        { ok: false, safeZone: true, message: 'SAFE_ZONE active: write operation guarded by NEXORA Shield' },
        { status: 423 }
      );
    }
  }

  return res;
}

export const config = {
  matcher: ['/api/:path*', '/dashboard', '/security', '/admin', '/mcn', '/studio'],
};
