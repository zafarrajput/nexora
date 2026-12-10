export interface VideoMetrics {
  title: string;
  ctr: number;            // %
  avgViewDuration: number; // % of video watched
  retention30s: number;    // % still watching at 30s
  impressions: number;
  seoScore: number;        // 0-100
}

export interface Recommendation {
  priority: 'high' | 'medium' | 'low';
  area: 'CTR' | 'Retention' | 'SEO' | 'Reach';
  title: string;
  detail: string;
  impact: string;
}

/** Deterministic diagnostics: same metrics always produce the same fix list. */
export function diagnose(m: VideoMetrics): { score: number; recommendations: Recommendation[] } {
  const recs: Recommendation[] = [];

  if (m.ctr < 4) recs.push({ priority: 'high', area: 'CTR', title: 'Thumbnail is not earning the click', detail: 'CTR under 4% usually means the thumbnail text is unreadable at small sizes or shows no emotion. Redesign with one expressive face, max 3 words, and a bold number.', impact: 'Highest-leverage fix: every point of CTR multiplies reach.' });
  else if (m.ctr < 7) recs.push({ priority: 'medium', area: 'CTR', title: 'Test a second thumbnail concept', detail: 'CTR is workable but not strong. A/B test a contrasting concept (different face angle or 2-word text) and keep the winner after 48 hours.', impact: 'Could add 1–3 CTR points within one publishing cycle.' });

  if (m.retention30s < 55) recs.push({ priority: 'high', area: 'Retention', title: 'The first 30 seconds lose viewers', detail: 'Fewer than 55% reach 30s. Open on the payoff, not the intro. State the promise, show proof, then explain.', impact: 'Fixing the open lifts average view duration across the whole video.' });
  else if (m.retention30s < 70) recs.push({ priority: 'medium', area: 'Retention', title: 'Tighten the opening segment', detail: 'Cut the first segment by 15–20 seconds and move one strong moment into the first 30 seconds.', impact: 'Small pacing wins compound into retention.' });

  if (m.avgViewDuration < 35) recs.push({ priority: 'high', area: 'Retention', title: 'Mid-video sag detected', detail: 'Average view duration under 35% points to a slow middle. Add a pattern interrupt (new angle, on-screen counter, or mini-payoff) every 60–90 seconds.', impact: 'Raises watch time, which the algorithm rewards with more impressions.' });

  if (m.seoScore < 60) recs.push({ priority: 'medium', area: 'SEO', title: 'Metadata is under-optimized', detail: 'Lead keywords are missing from the title/description. Put the primary keyword in the first 40 characters of the title and repeat it naturally in the description.', impact: 'Improves search traffic, which compounds over months.' });
  else if (m.seoScore < 80) recs.push({ priority: 'low', area: 'SEO', title: 'Polish keyword coverage', detail: 'Add 2–3 long-tail variations viewers actually type, and mirror them in tags and the pinned comment.', impact: 'Steady, low-effort search lift.' });

  if (m.impressions < 5000 && m.ctr >= 6) recs.push({ priority: 'medium', area: 'Reach', title: 'Good CTR, low reach — promote the winner', detail: 'Strong CTR with low impressions means the algorithm stopped testing it early. Share to community/shorts and pin a comment in the first hour.', impact: 'Converts proven CTR into more impressions.' });

  if (recs.length === 0) recs.push({ priority: 'low', area: 'Reach', title: 'Healthy fundamentals — scale cadence', detail: 'CTR, retention and SEO are all in a good range. Increase publishing cadence and protect the format that works.', impact: 'Consistency now beats tinkering.' });

  const order = { high: 0, medium: 1, low: 2 } as const;
  recs.sort((a, b) => order[a.priority] - order[b.priority]);

  const score = Math.max(0, Math.min(100, Math.round(
    Math.min(m.ctr, 12) / 12 * 35 +
    Math.min(m.retention30s, 100) * 0.35 +
    Math.min(m.avgViewDuration, 60) / 60 * 15 +
    Math.min(m.seoScore, 100) * 0.15,
  )));
  return { score, recommendations: recs };
}

export const SAMPLE_VIDEOS: VideoMetrics[] = [
  { title: '10 Video Ideas That Grew My Channel Fast', ctr: 8.4, avgViewDuration: 48, retention30s: 72, impressions: 84000, seoScore: 86 },
  { title: 'My Honest Morning Routine (It Failed)', ctr: 3.2, avgViewDuration: 31, retention30s: 44, impressions: 9200, seoScore: 52 },
  { title: 'How I Edit Videos 3x Faster', ctr: 6.1, avgViewDuration: 52, retention30s: 66, impressions: 41000, seoScore: 74 },
];
