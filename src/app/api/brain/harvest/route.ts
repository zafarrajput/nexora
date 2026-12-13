import { NextResponse } from 'next/server';
import { evolveFromInteraction, recallLearnedKnowledge } from '@/lib/selfEvolve';

/**
 * Legal Public Trend Harvester:
 * Public RSS feeds (Google Trends public daily RSS) se legal trending search topics
 * fetch kar ke NEXORA self-memory ko automatically update karta hai.
 */
export async function GET() {
  const feeds = [
    { url: 'https://trends.google.com/trending/rss?geo=US', region: 'Global/US' },
    { url: 'https://trends.google.com/trending/rss?geo=PK', region: 'Pakistan' },
  ];

  const harvested: string[] = [];

  for (const f of feeds) {
    try {
      const res = await fetch(f.url, { next: { revalidate: 3600 } });
      if (!res.ok) continue;
      const xml = await res.text();
      const matches = [...xml.matchAll(/<title>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/title>/g)]
        .map((m) => m[1]?.trim())
        .filter((t) => t && !t.toLowerCase().includes('daily search trends'))
        .slice(0, 8);

      for (const topic of matches) {
        harvested.push(`${topic} (${f.region})`);
        await evolveFromInteraction({
          serviceKeyName: 'creator-hq',
          queryTopic: topic,
          summary: `Live Legal Trend (${f.region}): "${topic}" — trending public search interest harvested automatically.`,
          outputPayload: { source: 'Google Trends Public RSS', region: f.region, harvestedAt: new Date().toISOString() },
        });
      }
    } catch {
      // Fail-safe: continue cleanly if a feed is temporarily unreachable
    }
  }

  const brain = await recallLearnedKnowledge('creator-hq', '');

  return NextResponse.json({
    ok: true,
    legalSource: 'Public Search Trend Feeds + User Telemetry',
    newlyHarvestedCount: harvested.length,
    harvestedTopics: harvested,
    brainGeneration: brain.brainGeneration,
    totalLearnedBlocks: brain.totalLearnedCount,
  });
}

export async function POST(req: NextRequest) {
  return GET(req);
}
