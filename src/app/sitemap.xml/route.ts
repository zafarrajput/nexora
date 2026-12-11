import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://nexora.vercel.app';
  const staticRoutes = ['', '/pricing', '/guides', '/about', '/contact', '/privacy-policy', '/terms'];

  let dynamicSlugs: string[] = [];
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
    if (url && key) {
      const db = createClient(url, key, { auth: { persistSession: false } });
      const { data } = await db
        .from('nexora_self_memory')
        .select('topic_key')
        .order('quality_score', { ascending: false })
        .limit(40);
      if (data) {
        dynamicSlugs = data.map((r) => `/guides?topic=${encodeURIComponent(r.topic_key)}`);
      }
    }
  } catch {}

  const allUrls = [...staticRoutes, ...dynamicSlugs];
  const now = new Date().toISOString();

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (path) => `  <url>
    <loc>${baseUrl}${path}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>daily</changefreq>
    <priority>${path === '' ? '1.0' : path === '/pricing' ? '0.9' : '0.8'}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  return new NextResponse(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
