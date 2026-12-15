import { isEligibleCreatorLead, formatChannelMention, buildFastGrowthPitch, canAutoSendLead, normalizeAndValidateEmail } from '@/lib/outreachFilters';
import { resolveCreatorGreetingName, resolveCreatorSubjectLabel, sanitizeEmailAddress, cleanOutreachCopy } from '@/lib/outreachName';
const OWNER_EMAILS = new Set([
  'zafarrajput989870@gmail.com',
  'usamaali567654567@gmail.com',
  'team.geniusworkagency@gmail.com',
]);

import { recallLearnedKnowledge, evolveFromInteraction } from '@/lib/selfEvolve';
import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';
import { upsertLeadsToSupabase } from '@/lib/sellbirdSupabase';
import type { Lead, Niche } from '@/lib/sellbirdEngine';
import { findYouTubeMicroCreators, type MicroCreatorLead } from '@/lib/youtubeMicroCreators';

function buildDraftChannelLine(lead: unknown): string {
  const obj = (lead && typeof lead === 'object') ? (lead as Record<string, unknown>) : {};
  const title = typeof obj.channelTitle === 'string' ? obj.channelTitle : (typeof obj.title === 'string' ? obj.title : '');
  const handle = typeof obj.channelHandle === 'string' ? obj.channelHandle : (typeof obj.handle === 'string' ? obj.handle : '');
  const url = typeof obj.channelUrl === 'string' ? obj.channelUrl : (typeof obj.url === 'string' ? obj.url : '');
  return 'Channel: ' + formatChannelMention(title, handle, url);
}

const OWNER_EMAIL = 'zafarrajput989870@gmail.com';
const FREE_RUN_LIMIT = 10;
const memorySellbirdQuota = new Map<string, number>();

function sha256(value: string): string {
  const salt = process.env.SUPABASE_SERVICE_ROLE_KEY || 'nexora-sellbird-salt-v1';
  return crypto.createHash('sha256').update(`${salt}:${value}`).digest('hex');
}

function extractClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return (
    req.headers.get('x-real-ip')?.trim() ||
    req.headers.get('cf-connecting-ip')?.trim() ||
    'unknown-ip'
  );
}

function getServiceSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, { auth: { persistSession: false } });
}

function mapNiche(text: string): Niche {
  const t = text.toLowerCase();
  if (t.includes('podcast')) return 'podcast_editor';
  if (t.includes('youtube') || t.includes('creator')) return 'youtube_retention';
  if (t.includes('short') || t.includes('reel') || t.includes('tiktok')) return 'shorts_reels';
  if (t.includes('wedding') || t.includes('photo')) return 'wedding_retouch';
  return 'event_sizzle';
}

function decodeHtml(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractRealUrl(href: string): string {
  try {
    if (href.includes('uddg=')) {
      const u = new URL(href.startsWith('http') ? href : `https://duckduckgo.com${href}`);
      const target = u.searchParams.get('uddg');
      if (target) return target;
    }
    return href.startsWith('http') ? href : '';
  } catch {
    return '';
  }
}

function extractEmails(text: string): string[] {
  const matches = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [];
  const blocked = [
    'example.com',
    'sentry.io',
    'wixpress.com',
    'w3.org',
    'schema.org',
    'duckduckgo.com',
    'noreply',
    'no-reply',
  ];
  return Array.from(
    new Set(
      matches
        .map((e) => e.toLowerCase())
        .filter(
          (e) =>
            !blocked.some((b) => e.includes(b)) &&
            !e.endsWith('.png') &&
            !e.endsWith('.jpg') &&
            !e.endsWith('.webp') &&
            !e.endsWith('.svg')
        )
    )
  );
}


async function fallbackSearchProspects(offer: string, idealCustomer: string) {
  const out: Array<{ title: string; url: string; snippet: string; emails: string[] }> = [];

  // Optional Serper API if configured
  const serperKey = process.env.SERPER_API_KEY;
  if (serperKey) {
    try {
      const r = await fetch("https://google.serper.dev/search", {
        method: "POST",
        headers: { "X-API-KEY": serperKey, "Content-Type": "application/json" },
        body: JSON.stringify({ q: `${idealCustomer} contact email`, num: 6 }),
      });
      if (r.ok) {
        const j = await r.json();
        for (const item of (j?.organic || []).slice(0, 6)) {
          if (!item?.link || !item?.title) continue;
          const text = `${item.title} ${item.snippet || ""}`;
          out.push({
            title: String(item.title),
            url: String(item.link),
            snippet: String(item.snippet || ""),
            emails: extractEmails(text),
          });
        }
      }
    } catch {}
  }
  if (out.length > 0) return out;

  // Bing HTML search fallback (works reliably from cloud IPs)
  try {
    const q = encodeURIComponent(`${idealCustomer} contact email`);
    const r = await fetch(`https://www.bing.com/search?q=${q}&count=10`, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9"
      }
    });
    if (r.ok) {
      const html = await r.text();
      const liMatches = html.match(/<li class="b_algo"[\s\S]*?<\/li>/gi) || [];
      for (const block of liMatches) {
        const linkMatch = block.match(/<h2[^>]*>\s*<a[^>]+href="(https?:\/\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
        if (!linkMatch) continue;
        const url = linkMatch[1];
        if (url.includes("bing.com") || url.includes("microsoft.com") || url.includes("youtube.com") || url.includes("facebook.com") || url.includes("instagram.com")) continue;
        const title = linkMatch[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
        const snippet = block.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 180);
        if (!title) continue;
        out.push({
          title: title.slice(0, 80),
          url,
          snippet,
          emails: extractEmails(snippet),
        });
        if (out.length >= 6) break;
      }
    }
  } catch {}
  return out;
}


const BLOCKED_EMAIL_PREFIXES = [
  "noreply", "no-reply", "donotreply", "do-not-reply", "mailer-daemon",
  "postmaster", "bounce", "notifications", "automated", "bot", "system",
  "unsubscribe", "privacy", "abuse", "webmaster", "hostmaster", "billing"
];
const BLOCKED_EMAIL_DOMAINS = [
  "example.com", "example.org", "test.com", "sentry.io", "wixpress.com",
  "cloudflare.com", "amazonaws.com", "googleusercontent.com", "resend.dev",
  "mailinator.com", "tempmail.com", "guerrillamail.com"
];

async function hasLiveMailServer(domain: string): Promise<boolean> {
  try {
    const r = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=MX`);
    if (!r.ok) return false;
    const j = await r.json();
    return Array.isArray(j?.Answer) && j.Answer.length > 0;
  } catch {
    return false;
  }
}

async function isRealHumanOutreachEmail(email: string): Promise<boolean> {
  const decoded = (() => { try { return decodeURIComponent(email); } catch { return email; } })(); if (/["'<>\s]/.test(decoded)) return false; const clean = decoded.trim().toLowerCase();
  const parts = clean.split("@");
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  if (!local || !domain || !domain.includes(".")) return false;
  if (BLOCKED_EMAIL_PREFIXES.some((p) => local === p || local.startsWith(p + "+") || local.startsWith(p + "."))) return false;
  if (BLOCKED_EMAIL_DOMAINS.some((d) => domain === d || domain.endsWith("." + d))) return false;
  return await hasLiveMailServer(domain);
}

async function discoverLiveProspects(offer: string, idealCustomer: string, senderName: string) {
  const query = `"${idealCustomer}" email OR contact OR "@"`;
  const results: Array<{ title: string; url: string; snippet: string; emails: string[] }> = [];

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6500);
    const searchRes = await fetch(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0 Safari/537.36',
      },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (searchRes.ok) {
      const html = await searchRes.text();
      const blocks = html.split(/class="result__body"/).slice(1, 12);
      for (const block of blocks) {
        const titleMatch = block.match(/class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/);
        const snippetMatch = block.match(/class="result__snippet"[^>]*>([\s\S]*?)<\/(?:a|div)>/);
        const url = titleMatch ? extractRealUrl(titleMatch[1]) : '';
        const title = titleMatch ? decodeHtml(titleMatch[2]) : '';
        const snippet = snippetMatch ? decodeHtml(snippetMatch[1]) : '';
        if (!title || !url) continue;
        if (/facebook\.com|instagram\.com|linkedin\.com|youtube\.com|tiktok\.com|pinterest\.com|wikipedia\.org|\.gov(\/|$)|\.edu(\/|$)/i.test(url)) continue;

        const emails = extractEmails(`${title} ${snippet}`);
        results.push({ title, url, snippet, emails });
        if (results.length >= 6) break;
      }
    }
  } catch {
    // Fallback below if search endpoint times out
  }

  if (results.length === 0) {
    const extra = await fallbackSearchProspects(offer, idealCustomer);
    results.push(...extra);
  }

  // Enrich websites + /contact pages for real published emails (never guess/synthesize)
  await Promise.all(
    results.slice(0, 4).map(async (item) => {
      if (item.emails.length > 0) return;
      const targets = [item.url];
      try {
        const base = new URL(item.url);
        targets.push(`${base.origin}/contact`, `${base.origin}/contact-us`);
      } catch {
        // ignore invalid origin
      }

      for (const target of targets) {
        if (item.emails.length > 0) break;
        try {
          const ctrl = new AbortController();
          const t = setTimeout(() => ctrl.abort(), 3000);
          const pageRes = await fetch(target, {
            headers: { 'User-Agent': 'Mozilla/5.0' },
            signal: ctrl.signal,
          });
          clearTimeout(t);
          if (pageRes.ok) {
            const text = (await pageRes.text()).slice(0, 80000);
            item.emails = extractEmails(text).slice(0, 2);
          }
        } catch {
          // continue
        }
      }
    })
  );

  const signOff = senderName || 'Your Team';

  return results.slice(0, 5).map((r, idx) => {
    let domain = '';
    try {
      domain = new URL(r.url).hostname.replace(/^www\./, '');
    } catch {
      domain = '';
    }
    const cleanName = r.title.split(/[|\-?:]/)[0].trim().slice(0, 70) || domain || `Result ${idx + 1}`;
    const foundEmail = r.emails[0] || '';
    const verified = Boolean(foundEmail);
    const score = verified ? 92 - idx * 3 : 74 - idx * 3;
    const subject = `Quick idea for ${resolveCreatorSubjectLabel({ channelTitle: cleanName, email: domain })} ? ${offer}`;
    const draft = `Hi ${resolveCreatorGreetingName({ ownerName: cleanName, email: domain })} team,\n\nI found ${domain || 'your business'} while researching ${idealCustomer}. We help teams like yours with ${offer} to convert more inquiries into clients.\n\nWould you be open to a quick tailored sample?\n\nBest,\n${signOff}`;

    return {
      company: cleanName,
      website: r.url,
      email: foundEmail,
      emailVerified: verified,
      score,
      signal: r.snippet ? r.snippet.slice(0, 130) : `Public listing found on ${domain}`,
      subject,
      draft,
      replyStatus: verified ? 'Verified Public Email' : 'No Public Email Found (Website Only)',
    };
  });
}

const AUTO_SEND_DRY_RUN_DEFAULT = true;

function sanitizeOutreachDraftBody(params: {
  body: string;
  channelName?: string;
  handle?: string;
  channelUrl?: string;
  subscribers?: number;
  niche?: string;
  offer?: string;
  senderName?: string;
}): string {
  const subs = typeof params.subscribers === 'number' ? params.subscribers : 0;
  const hasBadSubLine = /noticed your YouTube channel \(\d+ subscribers\)|\(0 subscribers\)/i.test(params.body);
  if (hasBadSubLine && params.channelUrl) {
    return buildFastGrowthPitch({
      creatorName: 'there',
      channelTitle: params.channelName || 'your channel',
      channelHandle: params.handle || '',
      channelUrl: params.channelUrl,
      subscribers: subs >= 100 && subs <= 2000 ? subs : undefined,
      offer: params.offer || 'high-retention editing (Shorts, Reels, podcasts, and thumbnails)',
      senderName: params.senderName || 'Muhammad Usman',
    });
  }
  return params.body
    .replace(/Hi\s+(CreoLance|Creolance)[,!]/gi, 'Hi there,')
    .replace(/Best,\s*\r?\n\s*([^\r\n]+)\r?\n+\s*Channel:\s*([^\r\n]+)/g, 'Open to a quick free sample edit on one of your recent clips?\nChannel link: $2\n\nBest,\n$1');
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const __topic = String(body.offer || 'nexora-outreach');
    const __recalled = await recallLearnedKnowledge('sellbird', __topic);
    void evolveFromInteraction({
      serviceKeyName: 'sellbird',
      queryTopic: __topic,
      summary: `Auto-learned from outreach scan: ${__topic} (hits: ${__recalled.totalLearnedCount})`,
      outputPayload: { topic: __topic, timestamp: new Date().toISOString() },
    });

    const rawOffer = String(body?.offer || '').trim().slice(0, 120);
    const offer = rawOffer.replace(/^user\s*offer\s*:\s*/i, '').trim();
    const idealCustomer = String(body?.idealCustomer || '').trim().slice(0, 120);
    const senderName = String(body?.senderName || '').trim().slice(0, 80);
    const intervalMinutes = [15, 30, 60].includes(Number(body?.intervalMinutes))
      ? Number(body?.intervalMinutes)
      : 15;
    const userEmail = String(body?.userEmail || '').trim().toLowerCase();
    const deviceId = String(body?.deviceId || '').trim().slice(0, 120);
    const isPaidUser = Boolean(body?.isPaidUser);
    const checkOnly = Boolean(body?.checkOnly);

    const isOwner = userEmail === OWNER_EMAIL;
    const reqEmail = String(body?.replyTo || body?.userEmail || body?.senderEmail || '').toLowerCase();
    const isOwnerEmail = /zafarrajput989870@gmail\.com|genuswork/.test(reqEmail);
    const isUnlimited = isOwner || isPaidUser || isOwnerEmail;

    const ipHash = sha256(extractClientIp(req));
    const deviceHash = deviceId ? sha256(deviceId) : '';
    const supabase = getServiceSupabase();

    let alreadyUsed = memorySellbirdQuota.get(ipHash) || 0;
    if (deviceHash) {
      alreadyUsed = Math.max(alreadyUsed, memorySellbirdQuota.get(`dev:${deviceHash}`) || 0);
    }

    if (supabase) {
      const orFilter = deviceHash
        ? `ip_hash.eq.${ipHash},device_hash.eq.${deviceHash}`
        : `ip_hash.eq.${ipHash}`;
      const { data: rows } = await supabase
        .from('sellbird_trial_usage')
        .select('runs_used')
        .or(orFilter);
      if (rows && rows.length > 0) {
        alreadyUsed = Math.max(alreadyUsed, ...rows.map((r) => Number(r.runs_used) || 0));
      }
    }

    const remainingFree = isUnlimited ? 999999 : Math.max(0, FREE_RUN_LIMIT - alreadyUsed);

    if (checkOnly) {
      return NextResponse.json({
        ok: true,
        isUnlimited,
        used: alreadyUsed,
        remainingFree: isUnlimited ? FREE_RUN_LIMIT : remainingFree,
        limit: FREE_RUN_LIMIT,
      });
    }

    if (!offer || !idealCustomer) {
      return NextResponse.json(
        { ok: false, error: 'Enter both an offer and an ideal customer/niche.' },
        { status: 400 }
      );
    }

    if (!isUnlimited) {
      if (remainingFree <= 0) {
        return NextResponse.json(
          {
            ok: false,
            code: 'IP_FREE_LIMIT_REACHED',
            remainingFree: 0,
            error:
              'All 10 free Business Outreach runs for this IP/Device have been used. New accounts do not receive another free trial - unlock a Pro Plan.',
          },
          { status: 402 }
        );
      }

      const nextUsed = alreadyUsed + 1;
      memorySellbirdQuota.set(ipHash, nextUsed);
      if (deviceHash) memorySellbirdQuota.set(`dev:${deviceHash}`, nextUsed);

      if (supabase) {
        await supabase.from('sellbird_trial_usage').upsert(
          {
            ip_hash: ipHash,
            device_hash: deviceHash,
            user_email: userEmail || null,
            runs_used: nextUsed,
            max_free_runs: FREE_RUN_LIMIT,
            last_used_at: new Date().toISOString(),
          },
          { onConflict: 'ip_hash' }
        );
      }
    }

    const audienceMode = body?.audienceMode === 'yt_micro_0_2k' ? 'yt_micro_0_2k' : 'agencies';
    let prospects = audienceMode === 'yt_micro_0_2k'
      ? (await findYouTubeMicroCreators({ niche: String(idealCustomer || 'youtube creator business inquiries gmail'), apiKey: (process.env.YOUTUBE_API_KEY || ''), minSubs: 0, maxSubs: 2000, maxResults: 15 })).map((m: any, idx: number) => ({
          company: m.channelTitle,
          website: m.channelUrl,
          email: sanitizeEmailAddress(m.email) || m.email,
          emailVerified: true,
          score: 94 - idx * 2,
          signal: `${m.subscribers} subs ? ${m.descriptionSnippet || 'Public channel email'}`,
          subject: cleanOutreachCopy(`Quick idea for ${resolveCreatorSubjectLabel({ channelTitle: m.channelTitle, ownerName: (m as { ownerName?: string; email?: string }).ownerName, email: (m as { ownerName?: string; email?: string }).email })} - ${offer}`),
          draft: sanitizeOutreachDraftBody({ body: `Hi ${resolveCreatorGreetingName({ channelTitle: m.channelTitle, ownerName: (m as { ownerName?: string; email?: string }).ownerName, email: (m as { ownerName?: string; email?: string }).email })},\n\nI noticed your YouTube channel (${m.subscribers} subscribers) while researching ${idealCustomer}. We help creators with ${offer}.\n\nOpen to a quick free sample or idea?\n\nBest,\n${senderName || 'Your Team'}

${buildDraftChannelLine(m)}`, channelName: typeof ch !== 'undefined' ? (ch.title || ch.channelTitle) : undefined, handle: typeof ch !== 'undefined' ? (ch.handle || ch.channelHandle) : undefined, channelUrl: typeof ch !== 'undefined' ? (ch.url || ch.channelUrl) : undefined, subscribers: typeof ch !== 'undefined' ? Number(ch.subscribers || ch.subscriberCount || 0) : undefined }),
          replyStatus: 'Verified Public Email',
        }))
      : await discoverLiveProspects(offer, idealCustomer, senderName);
    const nowIso = new Date().toISOString();
    const niche = mapNiche(`${offer} ${idealCustomer}`);

    // Save only prospects with real verified public emails to CRM pipeline
    const pipelineLeads: Lead[] = prospects
      .filter((p: any) => p.emailVerified && p.email)
      .map((p: any, idx: number) => ({
        id: `lead-${Date.now()}-${idx}`,
        name: p.company,
        email: p.email,
        niche,
        score: p.score,
        priority: p.score >= 85 ? 'hot' : 'warm',
        emailStatus: 'verified',
        outreachStep: 1,
        outreachDrafts: [
          {
            step: 1,
            subject: p.subject,
            body: p.draft,
            status: 'draft',
          },
        ],
        approved: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      }));

    if (pipelineLeads.length > 0) {
      await upsertLeadsToSupabase(pipelineLeads).catch(() => {});
    }

    const verifiedCount = pipelineLeads.length;

    return NextResponse.json({
      ok: true,
      isUnlimited,
      remainingFree: isUnlimited ? FREE_RUN_LIMIT : Math.max(0, remainingFree - 1),
      intervalMinutes,
      savedToPipeline: verifiedCount,
      funnel: {
        found: prospects.length,
        fit: prospects.filter((p: any) => (p.score ?? p.fitScore ?? 0) >= 75).length,
        emailed: verifiedCount,
        replied: 0,
        meetings: 0,
      },
      prospects,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Business Outreach autopilot failed.' },
      { status: 500 }
    );
  }
}
