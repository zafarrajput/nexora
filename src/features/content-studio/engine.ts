import type { ContentPost } from '@/types/domain';

/** Deterministic, rule-based scoring — zero paid AI tokens. Same input, same score. */
const POWER_WORDS = ['how', 'why', 'best', 'worst', 'secret', 'mistakes', 'free', 'fast', 'proven', 'exact', 'step', 'real', 'honest'];
const NUMBER_RE = /\d+/;

export interface ScoreResult {
  score: number;
  checks: { label: string; passed: boolean; tip: string }[];
}

export function scoreTitle(title: string): ScoreResult {
  const t = title.trim();
  const words = t ? t.split(/\s+/).length : 0;
  const lower = t.toLowerCase();
  const checks = [
    { label: 'Title length 30–60 characters', passed: t.length >= 30 && t.length <= 60, tip: 'Aim for 30–60 characters so the full title shows on mobile.' },
    { label: 'Contains a number', passed: NUMBER_RE.test(t), tip: 'Numbers stop the scroll (“7 ideas”, “in 30 days”).' },
    { label: 'Has a power word', passed: POWER_WORDS.some((w) => lower.includes(w)), tip: `Add one: ${POWER_WORDS.slice(0, 6).join(', ')}…` },
    { label: 'Under 12 words', passed: words > 0 && words <= 12, tip: 'Keep it scannable — 12 words or fewer.' },
    { label: 'Not ALL CAPS', passed: t.length > 0 && t === t.toUpperCase() ? false : true, tip: 'ALL CAPS reads as shouting and hurts trust.' },
  ];
  const score = Math.round((checks.filter((c) => c.passed).length / checks.length) * 100);
  return { score, checks };
}

export function scoreHook(hook: string): number {
  const h = hook.trim();
  if (!h) return 0;
  let score = 40;
  if (h.length >= 40) score += 20;
  if (/\?/.test(h) || /\b(i|you|we)\b/i.test(h)) score += 15;
  if (NUMBER_RE.test(h)) score += 15;
  if (h.length <= 140) score += 10;
  return Math.min(100, score);
}

export function scorePost(post: Pick<ContentPost, 'title' | 'hook' | 'script' | 'thumbnailConcept' | 'seoKeywords'>): ScoreResult {
  const titleScore = scoreTitle(post.title).score;
  const hookScore = scoreHook(post.hook);
  const keywords = post.seoKeywords.split(',').map((s) => s.trim()).filter(Boolean);
  const checks = [
    { label: 'Script has a clear structure', passed: post.script.trim().length >= 120, tip: 'Write at least a Hook → Promise → Segments → CTA outline (120+ characters).' },
    { label: 'Thumbnail concept is specific', passed: post.thumbnailConcept.trim().length >= 20, tip: 'Describe faces, text (max 3 words) and contrast — vague concepts underperform.' },
    { label: '3–5 SEO keywords', passed: keywords.length >= 3 && keywords.length <= 5, tip: 'Add 3–5 comma-separated keywords viewers actually search.' },
    { label: 'Hook names the payoff', passed: scoreHook(post.hook) >= 60, tip: 'State the concrete result in the first sentence, ideally with a number.' },
  ];
  const base = Math.round((titleScore + hookScore) / 2);
  const bonus = checks.filter((c) => c.passed).length * 5;
  return { score: Math.min(100, Math.round(base * 0.8) + bonus), checks: [...scoreTitle(post.title).checks, ...checks] };
}

export function suggestTitles(topic: string): string[] {
  const t = topic.trim() || 'growing your channel';
  return [
    `7 ${t} mistakes beginners make`,
    `How I doubled results with ${t} in 30 days`,
    `The honest truth about ${t}`,
    `${t}: what nobody tells you`,
    `I tested ${t} for 30 days — here is the result`,
  ];
}

export function suggestHooks(topic: string): string[] {
  const t = topic.trim() || 'this';
  return [
    `Stop doing ${t} wrong — do this instead.`,
    `In the next 60 seconds, ${t} will finally click.`,
    `I wasted 6 months on ${t}. Here is what worked.`,
    `You are one fix away from ${t} working.`,
  ];
}
