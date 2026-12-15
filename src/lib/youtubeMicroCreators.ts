export interface MicroCreatorLead {
  channelId: string;
  title: string;
  ownerName: string;
  handle: string;
  channelUrl: string;
  country: string;
  subscribers: number;
  email: string;
  descriptionSnippet: string;
  emailSource:
    | 'channel_description'
    | 'video_description'
    | 'creator_website'
    | 'social_bio_index'
    | 'search_index';
  detectedCategory: string;
  lastUploadAt: string | null;
}

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const URL_REGEX = /https?:\/\/[^\s"'<>()]+/gi;
const BLOCKED_DOMAINS = [
  'example.com',
  'domain.com',
  'email.com',
  'sentry.io',
  'wixpress.com',
  'youtube.com',
  'google.com',
  'gstatic.com',
  'ggpht.com',
  'bing.com',
  'duckduckgo.com',
  'instagram.com',
  'twitter.com',
  'x.com',
  'tiktok.com',
  'facebook.com',
];

const NON_NAME_WORDS = new Set([
  'official', 'channel', 'tv', 'media', 'studio', 'studios', 'gaming', 'plays',
  'tech', 'reviews', 'vlog', 'vlogs', 'daily', 'podcast', 'show', 'news',
  'clips', 'shorts', 'edits', 'world', 'hub', 'zone', 'central', 'network',
  'production', 'productions', 'records', 'music', 'beats', 'academy', 'lab',
  'labs', 'business', 'inquiries', 'contact', 'info', 'team', 'admin', 'support',
  'hello', 'hi', 'hey', 'mail', 'email', 'youtube', 'yt', 'creator', 'creators',
  'the', 'and', 'with', 'by', 'for', 'pro', 'hd', '4k', 'live', 'online',
]);

function cleanFirstName(raw: string): string | null {
  const word = raw.replace(/[^a-zA-Z]/g, '').trim();
  if (word.length < 2 || word.length > 16) return null;
  if (NON_NAME_WORDS.has(word.toLowerCase())) return null;
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

function extractOwnerFirstName(params: {
  title: string;
  description: string;
  email: string;
}): string {
  const { title, description, email } = params;
  const introPatterns = [
    /(?:my name is|i'm|i am|im|hosted by|created by|hey guys,? i'm|hello,? i'm|welcome,? i'm)\s+([A-Z][a-z]{1,15})\b/,
    /(?:contact|reach out to|email)\s+([A-Z][a-z]{1,15})\b/,
  ];
  for (const rx of introPatterns) {
    const m = description.match(rx);
    if (m && m[1]) {
      const valid = cleanFirstName(m[1]);
      if (valid) return valid;
    }
  }
  const titleWords = title
    .replace(/[|?\-??:()\[\]]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (titleWords.length >= 1 && titleWords.length <= 3) {
    const first = cleanFirstName(titleWords[0]);
    if (first && /^[A-Z]/.test(titleWords[0])) return first;
  }
  const localPart = (email.split('@')[0] || '').replace(/[0-9]+/g, '');
  for (const tok of localPart.split(/[._-]+/).filter(Boolean)) {
    const valid = cleanFirstName(tok);
    if (valid) return valid;
  }
  return title;
}

function extractBestPublicEmail(text: string): string | null {
  if (!text) return null;
  const decoded = text
    .replace(/\u0040/g, '@')
    .replace(/&#64;|&#x40;/gi, '@')
    .replace(/&#46;|&#x2e;/gi, '.')
    .replace(/\s*\[at\]\s*|\s*\(at\)\s*/gi, '@')
    .replace(/\s*\[dot\]\s*|\s*\(dot\)\s*/gi, '.');

  const mailtoMatches = Array.from(
    decoded.matchAll(/mailto:([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/gi)
  ).map((m) => m[1]);
  const rawMatches = [...mailtoMatches, ...(decoded.match(EMAIL_REGEX) || [])];

  const cleaned = rawMatches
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

function extractSocialHandles(text: string): string[] {
  const handles = new Set<string>();
  const urlMatches = text.matchAll(
    /https?:\/\/(?:www\.)?(?:instagram\.com|twitter\.com|x\.com|tiktok\.com)\/@?([a-zA-Z0-9._]{2,30})/gi
  );
  for (const m of urlMatches) {
    if (m[1] && !['p', 'reel', 'explore', 'share', 'intent', 'home'].includes(m[1].toLowerCase())) {
      handles.add(m[1]);
    }
  }
  return Array.from(handles).slice(0, 3);
}

async function fetchHtmlSnippet(url: string, timeoutMs = 3000): Promise<string> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const res = await fetch(url, {
      cache: 'no-store',
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml',
      },
    });
    clearTimeout(timer);
    if (!res.ok) return '';
    return await res.text();
  } catch {
    return '';
  }
}

// Layer 3: Crawl Linktree / Beacons / Carrd / Personal Website & /contact page
async function extractEmailFromCreatorWebsites(text: string): Promise<string | null> {
  const bioHubs: string[] = [];
  const personalSites: string[] = [];
  const urls = text.match(URL_REGEX) || [];

  for (const u of urls) {
    const clean = u.replace(/[.,;:!?\)\]]+$/, '');
    if (/linktr\.ee|carrd\.co|beacons\.ai|stan\.store|bio\.link|linkin\.bio|solo\.to|taplink|hoo\.be/i.test(clean)) {
      bioHubs.push(clean);
    } else if (
      !/youtube\.com|youtu\.be|instagram\.com|tiktok\.com|twitter\.com|x\.com|facebook\.com|discord\.gg|twitch\.tv|spotify\.com|apple\.com/i.test(
        clean
      )
    ) {
      personalSites.push(clean);
    }
  }

  const targets = [...new Set([...bioHubs, ...personalSites])].slice(0, 4);
  for (const url of targets) {
    const html = await fetchHtmlSnippet(url, 3000);
    const found = extractBestPublicEmail(html);
    if (found) return found;

    // Also try /contact on personal domain root
    try {
      const parsed = new URL(url);
      if (parsed.pathname === '/' || parsed.pathname === '') {
        const contactHtml = await fetchHtmlSnippet(`${parsed.origin}/contact`, 2500);
        const contactFound = extractBestPublicEmail(contactHtml);
        if (contactFound) return contactFound;
      }
    } catch {
      // Ignore malformed URL
    }
  }
  return null;
}

// Layer 4: Search Instagram / X / TikTok Bio & Google/Bing/DuckDuckGo Index for public email
async function findEmailViaSocialAndSearchIndex(params: {
  title: string;
  ytHandle: string;
  combinedText: string;
}): Promise<{ email: string; source: 'social_bio_index' | 'search_index' } | null> {
  const { title, ytHandle, combinedText } = params;
  const cleanYt = ytHandle.replace(/^@/, '').trim();
  const socialHandles = extractSocialHandles(combinedText);
  const primaryHandle = socialHandles[0] || cleanYt;

  // 4A: Instagram / X / TikTok bio index queries
  const socialQueries = [
    `site:instagram.com "${primaryHandle}" "@gmail.com"`,
    `site:tiktok.com "@${primaryHandle}" "@gmail.com"`,
    `site:x.com "${primaryHandle}" "@gmail.com"`,
  ];

  for (const q of socialQueries) {
    const ddgHtml = await fetchHtmlSnippet(
      `https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}`,
      3000
    );
    const found = extractBestPublicEmail(ddgHtml);
    if (found) return { email: found, source: 'social_bio_index' };
  }

  // 4B: General Google/Bing/DuckDuckGo index lookup by handle & channel title
  const webQueries = [
    `"${cleanYt}" "@gmail.com"`,
    `"${title}" "youtube" "@gmail.com"`,
    `"${cleanYt}" "business" "email"`,
  ];

  for (const q of webQueries) {
    const [ddgHtml, bingHtml] = await Promise.all([
      fetchHtmlSnippet(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}`, 3000),
      fetchHtmlSnippet(`https://www.bing.com/search?q=${encodeURIComponent(q)}`, 3000),
    ]);
    const found = extractBestPublicEmail(ddgHtml) || extractBestPublicEmail(bingHtml);
    if (found) return { email: found, source: 'search_index' };
  }

  return null;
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
    minSubs = 100,
    maxSubs = 2000,
    maxResults = 24,
  } = params;

  const tenMonthsAgo = new Date();
  tenMonthsAgo.setMonth(tenMonthsAgo.getMonth() - 10);
  const publishedAfter = tenMonthsAgo.toISOString();

  const cleanNiche =
    niche
      .replace(/business inquiries gmail/gi, '')
      .replace(/\bgmail\b/gi, '')
      .trim() || 'youtube creator';

  const regionQueries: Array<{ q: string; region: string }> = [
    { q: `${cleanNiche} gmail.com`, region: 'US' },
    { q: `${cleanNiche} business inquiries`, region: 'GB' },
    { q: `${cleanNiche} sponsorship collab`, region: 'CA' },
    { q: cleanNiche, region: 'AU' },
    { q: `${cleanNiche} contact email`, region: 'DE' },
    { q: `${cleanNiche} podcast vlog review`, region: 'AE' },
    { q: `${cleanNiche} creator management`, region: 'NL' },
    { q: `${cleanNiche} brand deals`, region: 'SE' },
  ];

  const channelIdsSet = new Set<string>();

  await Promise.all(
    regionQueries.map(async ({ q, region }) => {
      try {
        const [chRes, vidRes] = await Promise.all([
          fetch(
            `https://www.googleapis.com/youtube/v3/search?part=snippet&type=channel&regionCode=${region}&relevanceLanguage=en&maxResults=25&q=${encodeURIComponent(q)}&key=${encodeURIComponent(apiKey)}`,
            { cache: 'no-store' }
          ),
          fetch(
            `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&order=date&regionCode=${region}&relevanceLanguage=en&publishedAfter=${encodeURIComponent(publishedAfter)}&maxResults=25&q=${encodeURIComponent(q)}&key=${encodeURIComponent(apiKey)}`,
            { cache: 'no-store' }
          ),
        ]);

        if (chRes.ok) {
          const j = await chRes.json();
          for (const it of j.items || []) {
            const id = it?.id?.channelId || it?.snippet?.channelId;
            if (id) channelIdsSet.add(id);
          }
        }
        if (vidRes.ok) {
          const j = await vidRes.json();
          for (const it of j.items || []) {
            const id = it?.snippet?.channelId;
            if (id) channelIdsSet.add(id);
          }
        }
      } catch {
        // Continue other regions
      }
    })
  );

  const allChannelIds = Array.from(channelIdsSet).slice(0, 200);
  if (allChannelIds.length === 0) return [];

  const rawChannels: any[] = [];
  for (let i = 0; i < allChannelIds.length; i += 50) {
    const chunk = allChannelIds.slice(i, i + 50);
    const channelsUrl = `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics,contentDetails&id=${chunk.join(',')}&key=${encodeURIComponent(apiKey)}`;
    const channelsRes = await fetch(channelsUrl, { cache: 'no-store' });
    if (channelsRes.ok) {
      const channelsJson = await channelsRes.json();
      rawChannels.push(...(channelsJson.items || []));
    }
  }

  const inRangeChannels = rawChannels.filter((ch) => {
    const subs = Number(ch?.statistics?.subscriberCount || 0);
    const hiddenSubs = Boolean(ch?.statistics?.hiddenSubscriberCount);
    if (hiddenSubs) return false;
    return subs >= minSubs && subs <= maxSubs;
  });

  // Balanced Low / Mid / High subscriber brackets so every tier gets fair representation
  const span = Math.max(1, maxSubs - minSubs);
  const lowBucket: any[] = [];
  const midBucket: any[] = [];
  const highBucket: any[] = [];
  for (const ch of inRangeChannels) {
    const subs = Number(ch?.statistics?.subscriberCount || 0);
    const ratio = (subs - minSubs) / span;
    if (ratio < 0.33) lowBucket.push(ch);
    else if (ratio < 0.66) midBucket.push(ch);
    else highBucket.push(ch);
  }

  const interleaved: any[] = [];
  const maxLen = Math.max(lowBucket.length, midBucket.length, highBucket.length);
  for (let i = 0; i < maxLen; i++) {
    if (highBucket[i]) interleaved.push(highBucket[i]);
    if (midBucket[i]) interleaved.push(midBucket[i]);
    if (lowBucket[i]) interleaved.push(lowBucket[i]);
  }

  const leads: MicroCreatorLead[] = [];
  let externalIndexLookups = 0;

  for (const ch of interleaved) {
    if (leads.length >= maxResults) break;
    const subs = Number(ch?.statistics?.subscriberCount || 0);
    const snippet = ch?.snippet || {};
    const title = String(snippet.title || 'Creator').trim();
    const customUrl = String(snippet.customUrl || '').trim();
    const channelId = String(ch.id || '').trim();
    const description = String(snippet.description || '');
    const country = String(snippet.country || 'Global').trim();

    let email = extractBestPublicEmail(description);
    let emailSource: MicroCreatorLead['emailSource'] = 'channel_description';
    let lastUploadAt: string | null = null;
    let combinedText = `${title} ${description}`;

    const uploadsPlaylistId = ch?.contentDetails?.relatedPlaylists?.uploads;
    if (uploadsPlaylistId) {
      try {
        const plUrl = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=15&playlistId=${encodeURIComponent(uploadsPlaylistId)}&key=${encodeURIComponent(apiKey)}`;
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
        // Ignore single playlist failure
      }
    }

    if (lastUploadAt) {
      const uploadDate = new Date(lastUploadAt);
      if (!Number.isNaN(uploadDate.getTime()) && uploadDate < tenMonthsAgo) {
        continue;
      }
    }

    const handle = customUrl
      ? customUrl.startsWith('@')
        ? customUrl
        : `@${customUrl}`
      : title;

    if (!email) {
      const siteEmail = await extractEmailFromCreatorWebsites(combinedText);
      if (siteEmail) {
        email = siteEmail;
        emailSource = 'creator_website';
      }
    }

    if (!email && externalIndexLookups < 22) {
      externalIndexLookups += 1;
      const indexed = await findEmailViaSocialAndSearchIndex({
        title,
        ytHandle: handle,
        combinedText,
      });
      if (indexed) {
        email = indexed.email;
        emailSource = indexed.source;
      }
    }

    if (!email) continue;

    const channelUrl = customUrl
      ? `https://www.youtube.com/${customUrl.startsWith('@') ? customUrl : '@' + customUrl}`
      : `https://www.youtube.com/channel/${channelId}`;

    const ownerName = extractOwnerFirstName({
      title,
      description: combinedText,
      email,
    });

    leads.push({
      channelId,
      title,
      ownerName,
      handle,
      channelUrl,
      country,
      subscribers: subs,
      email,
      descriptionSnippet: description.replace(/\s+/g, ' ').trim().slice(0, 170),
      emailSource,
      detectedCategory: detectChannelCategory(combinedText),
      lastUploadAt,
    });
  }

  return leads;
}
