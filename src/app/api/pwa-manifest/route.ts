import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json(
    {
      id: '/',
      name: 'NEXORA',
      short_name: 'NEXORA',
      description: 'Creator Work, Growth & Problem-Solving Platform for Dastaan-e-Fatah and V Toon Cartoons.',
      start_url: '/dashboard',
      scope: '/',
      display: 'standalone',
      background_color: '#0b0d14',
      theme_color: '#6d5dfc',
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      ],
    },
    {
      headers: {
        'Content-Type': 'application/manifest+json; charset=utf-8',
        'Cache-Control': 'public, max-age=0, must-revalidate',
      },
    }
  );
}
