import { NextResponse } from 'next/server';

import { SITE_URL } from '@/lib/site';

export async function GET() {
  const baseUrl = SITE_URL;
  const txt = `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${baseUrl}/sitemap.xml\n`;
  return new NextResponse(txt, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
