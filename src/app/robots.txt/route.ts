import { NextResponse } from 'next/server';

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://nexora.vercel.app';
  const txt = `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${baseUrl}/sitemap.xml\n`;
  return new NextResponse(txt, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
