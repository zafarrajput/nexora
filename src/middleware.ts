import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
export function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const shieldCookie = req.cookies.get('nexora_shield_mode')?.value || 'NORMAL_ACTIVE';
  res.headers.set('x-nexora-shield-mode', shieldCookie);
  if (shieldCookie === 'SAFE_ZONE' && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const p = req.nextUrl.pathname;
    if (!p.startsWith('/api/security/shield') && !p.startsWith('/api/intelligence/learn')) {
      return NextResponse.json({ ok: false, safeZone: true, message: 'SAFE_ZONE active: write operation guarded by NEXORA Shield' }, { status: 423 });
    }
  }
  return res;
}
export const config = { matcher: ['/api/:path*', '/dashboard', '/security', '/admin', '/mcn', "/manifest.webmanifest", "/sw.js"] };

