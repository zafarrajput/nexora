import { NextRequest, NextResponse } from 'next/server';

type OsmElement = {
  id?: number | string;
  tags?: Record<string, string | undefined>;
};

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      niche?: string;
      city?: string;
      apifyToken?: string;
    };
    const niche = String(body?.niche || 'dentist').trim();
    const city = String(body?.city || 'Lahore').trim();
    const apifyToken = String(body?.apifyToken || '').trim();

    if (apifyToken) {
      const res = await fetch(
        `https://api.apify.com/v2/acts/compass~crawler-google-places/runs?token=${encodeURIComponent(apifyToken)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            searchStringsArray: [`${niche} in ${city}`],
            maxCrawledPlacesPerSearch: 15,
          }),
        }
      );
      if (res.ok) {
        const runData = (await res.json()) as { data?: { id?: string } };
        return NextResponse.json({
          source: 'apify-run-started',
          runId: runData?.data?.id || null,
          leads: [],
          note: 'Apify Google Maps crawler run started.',
        });
      }
    }

    const safeNiche = niche.replace(/"/g, '');
    const query = `
      [out:json][timeout:18];
      (
        node["name"~"${safeNiche}",i](around:12000,31.5204,74.3587);
        way["name"~"${safeNiche}",i](around:12000,31.5204,74.3587);
        node["amenity"~"${safeNiche}",i](around:12000,31.5204,74.3587);
      );
      out center 20;
    `;

    const osmRes = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body: query,
    });

    if (!osmRes.ok) {
      return NextResponse.json(
        { source: 'fallback', leads: [], error: 'OSM temporary timeout' },
        { status: 200 }
      );
    }

    const data = (await osmRes.json()) as { elements?: OsmElement[] };
    const elements = Array.isArray(data?.elements) ? data.elements : [];

    const leads = elements.slice(0, 20).map((el, idx) => {
      const tags = el?.tags ?? {};
      const website = String(tags.website || tags['contact:website'] || '').trim();
      const phone = String(tags.phone || tags['contact:phone'] || '').trim();
      const signals: string[] = [];
      if (!website) signals.push('Missing Website');
      if (!phone) signals.push('No Direct Phone');
      if (signals.length === 0) signals.push('Active Web Presence');

      return {
        id: String(el?.id ?? idx),
        name: String(tags.name || `${niche} Prospect #${idx + 1}`),
        city,
        website: website || 'None',
        phone: phone || 'N/A',
        signals,
        priority: !website ? 'High (No Website)' : 'Medium',
      };
    });

    return NextResponse.json({ source: 'openstreetmap', leads });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        source: 'error',
        leads: [],
        error: err instanceof Error ? err.message : 'Lead discovery failed',
      },
      { status: 500 }
    );
  }
}