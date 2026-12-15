export interface MicroCreatorLead {
  channelId: string;
  title: string;
  handle: string;
  channelUrl: string;
  subscribers: number;
  email: string;
  descriptionSnippet: string;
  emailSource: 'channel_description' | 'video_description';
  detectedCategory: string;
  lastUploadAt: string | null;
}

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const BLOCKED_DOMAINS = [
  'example.com',
  'domain.com',
  'email.com',
  'sentry.io',
  'wixpress.com',
  'youtube.com',
  'google.com',
];

function extractBestPublicEmail(text: string): string | null {
  if (!text) return null;
  const matches = text.match(EMAIL_REGEX) || [];
  const cleaned = matches
    .map((m) => m.replace(/[.,;:!?\)\]]+$/, '').toLowerCase())
    .filter((email) => {
      const domain = email.split('@')[1] || '';
      if (!domain || BLOCKED_DOMAINS.some((b) => domain === b || domain.endsWith('.' + b))) {
        return false;
      }
      return true;
    });

  if (cleaned.length === 0) return null;
  const gmail = cleaned.find((e) => e.endsWith('@gmail.com'));
  return gmail || cleaned[0];
}

function detectChannelCategory(text: string): string {
  const lower = text.toLowerCase();
  if (/podcast|interview|episode|conversation|guest/.test(lower)) return 'Podcast & Long-Form Shows';
  if (/gaming|gameplay|minecraft|valorant|fortnite|stream/.test(lower)) return 'Gaming & High-Paced Content';
  if (/tech|ai\b|software|gadget|review|tutorial|coding/.test(lower)) return 'Tech, Tutorials & Reviews';
  if (/vlog|travel|lifestyle|daily|fitness|gym/.test(lower)) return 'Lifestyle & Vlogs';
  if (/finance|business|crypto|marketing|startup|entrepreneur/.test(lower)) return 'Business & Finance';
  return 'YouTube Content & Short-Form';
}

export async function findYouTubeMicroCreators(params: {
  niche: string;
  apiKey: string;
  minSubs?: number;
  maxSubs?: number;
  maxResults?: number;
}): Promise<MicroCreatorLead[]> {
  const {
    niche,
    apiKey,
    minSubs = 0,
    maxSubs = 2000,
    maxResults = 18,
  } = params;

  const tenMonthsAgo = new Date();
  tenMonthsAgo.setMonth(tenMonthsAgo.getMonth() - 10);
  const publishedAfter = tenMonthsAgo.toISOString();

  const baseQuery =
    niche.toLowerCase().includes('gmail') || niche.toLowerCase().includes('email')
      ? niche
      : `${niche} business inquiries gmail`;

  const [channelSearchRes, videoSearchRes] = await Promise.all([
    fetch(
      `https://www.googleapis.com/youtube/v3/search?part=snippet&type=channel&maxResults=35&q=${encodeURIComponent(baseQuery)}&key=${encodeURIComponent(apiKey)}`,
      { cache: 'no-store' }
    ),
    fetch(
      `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&order=date&publishedAfter=${encodeURIComponent(publishedAfter)}&maxResults=35&q=${encodeURIComponent(baseQuery)}&key=${encodeURIComponent(apiKey)}`,
      { cache: 'no-store' }
    ),
  ]);

  if (!channelSearchRes.ok && !videoSearchRes.ok) {
    const errText = await channelSearchRes.text();
    throw new Error(`YouTube search failed (${channelSearchRes.status}): ${errText.slice(0, 180)}`);
  }

  const channelIdsSet = new Set<string>();
  if (channelSearchRes.ok) {
    const j = await channelSearchRes.json();
    for (const it of j.items || []) {
      const id = it?.id?.channelId || it?.snippet?.channelId;
      if (id) channelIdsSet.add(id);
    }
  }
  if (videoSearchRes.ok) {
    const j = await videoSearchRes.json();
    for (const it of j.items || []) {
      const id = it?.snippet?.channelId;
      if (id) channelIdsSet.add(id);
    }
  }

  const channelIds = Array.from(channelIdsSet).slice(0, 45);
  if (channelIds.length === 0) return [];

  const channelsUrl = `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics,contentDetails&id=${channelIds.join(',')}&key=${encodeURIComponent(apiKey)}`;
  const channelsRes = await fetch(channelsUrl, { cache: 'no-store' });
  if (!channelsRes.ok) {
    const errText = await channelsRes.text();
    throw new Error(`YouTube channels lookup failed (${channelsRes.status}): ${errText.slice(0, 180)}`);
  }

  const channelsJson = await channelsRes.json();
  const leads: MicroCreatorLead[] = [];

  for (const ch of channelsJson.items || []) {
    if (leads.length >= maxResults) break;
    const subs = Number(ch?.statistics?.subscriberCount || 0);
    const hiddenSubs = Boolean(ch?.statistics?.hiddenSubscriberCount);
    if (hiddenSubs) continue;
    if (subs < minSubs || subs > maxSubs) continue;

    const snippet = ch?.snippet || {};
    const title = String(snippet.title || 'Creator').trim();
    const customUrl = String(snippet.customUrl || '').trim();
    const channelId = String(ch.id || '').trim();
    const description = String(snippet.description || '');

    let email = extractBestPublicEmail(description);
    let emailSource: 'channel_description' | 'video_description' = 'channel_description';
    let lastUploadAt: string | null = null;
    let combinedText = `${title} ${description}`;

    const uploadsPlaylistId = ch?.contentDetails?.relatedPlaylists?.uploads;
    if (uploadsPlaylistId) {
      try {
        const plUrl = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=6&playlistId=${encodeURIComponent(uploadsPlaylistId)}&key=${encodeURIComponent(apiKey)}`;
        const plRes = await fetch(plUrl, { cache: 'no-store' });
        if (plRes.ok) {
          const plJson = await plRes.json();
          const items = plJson.items || [];
          if (items[0]?.snippet?.publishedAt) {
            lastUploadAt = String(items[0].snippet.publishedAt);
          }
          for (const item of items) {
            const vTitle = String(item?.snippet?.title || '');
            const vDesc = String(item?.snippet?.description || '');
            combinedText += ` ${vTitle} ${vDesc}`;
            if (!email) {
              const found = extractBestPublicEmail(vDesc);
              if (found) {
                email = found;
                emailSource = 'video_description';
              }
            }
          }
        }
      } catch {
        // Ignore single channel playlist failure
      }
    }

    if (lastUploadAt) {
      const uploadDate = new Date(lastUploadAt);
      if (!Number.isNaN(uploadDate.getTime()) && uploadDate < tenMonthsAgo) {
        continue;
      }
    }

    if (!email) continue;

    const handle = customUrl
      ? customUrl.startsWith('@')
        ? customUrl
        : `@${customUrl}`
      : title;

    const channelUrl = customUrl
      ? `https://www.youtube.com/${customUrl.startsWith('@') ? customUrl : '@' + customUrl}`
      : `https://www.youtube.com/channel/${channelId}`;

    leads.push({
      channelId,
      title,
      handle,
      channelUrl,
      subscribers: subs,
      email,
      descriptionSnippet: description.replace(/\s+/g, ' ').trim().slice(0, 170),
      emailSource,
      detectedCategory: detectChannelCategory(combinedText),
      lastUploadAt,
    });
  }

  leads.sort((a, b) => {
    const ta = a.lastUploadAt ? new Date(a.lastUploadAt).getTime() : 0;
    const tb = b.lastUploadAt ? new Date(b.lastUploadAt).getTime() : 0;
    return tb - ta;
  });

  return leads;
}
