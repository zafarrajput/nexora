export const MIN_SUBSCRIBERS = 100;
export const MAX_SUBSCRIBERS = 2000;
export const MAX_UPLOAD_AGE_MONTHS = 10;

const EDITOR_BLOCK_RE = /\b(video editor|editing agency|freelance editor|editor for hire|thumbnail designer|motion graphics|gfx|vfx|capcut|premiere pro|after effects|davinci|shorts editor|reels editor|clipping agency)\b/i;

const LOW_INCOME_COUNTRY_CODES = new Set([
  'PK', 'IN', 'BD', 'NP', 'LK', 'NG', 'KE', 'PH', 'GH', 'EG', 'ID', 'VN', 'MM', 'KH', 'ET', 'TZ', 'UG', 'ZW', 'AF'
]);

const LOW_INCOME_EMAIL_TLDS_OR_PATTERNS = [
  /\.pk$/i, /\.in$/i, /\.bd$/i, /\.np$/i, /\.lk$/i, /\.ng$/i, /\.ke$/i, /\.ph$/i,
  /(pakistan|lahore|karachi|islamabad|india|mumbai|delhi|bangalore|bengaluru|hyderabad|chennai|dhaka|lagos|nairobi|manila)/i
];

const LOW_INCOME_TEXT_RE = /\b(pakistan|pakistani|lahore|karachi|islamabad|india|indian|mumbai|delhi|bangalore|bengaluru|hyderabad|chennai|kolkata|bangladesh|dhaka|nepal|sri lanka|nigeria|nigerian|lagos|kenya|nairobi|philippines|manila|\+92|\+91|\+880|\+977|\+94|\+234|\+254|\+63)\b/i;

export interface CreatorLeadCheckInput {
  subscribers?: unknown;
  subscriberCount?: unknown;
  hiddenSubscriberCount?: boolean;
  lastUploadAt?: string | number | Date | null;
  publishedAt?: string | number | Date | null;
  channelUrl?: string | null;
  channelHandle?: string | null;
  channelTitle?: string | null;
  description?: string | null;
  country?: string | null;
  email?: string | null;
}

export function isBlockedEditorChannel(input: {
  channelTitle?: string | null;
  channelHandle?: string | null;
  description?: string | null;
}): boolean {
  const hay = [input.channelTitle, input.channelHandle, input.description].filter(Boolean).join(' ');
  return EDITOR_BLOCK_RE.test(hay);
}

export function isBlockedLowIncomeRegion(input: {
  country?: string | null;
  channelTitle?: string | null;
  description?: string | null;
  email?: string | null;
}): boolean {
  const code = String(input.country || '').trim().toUpperCase();
  if (code && LOW_INCOME_COUNTRY_CODES.has(code)) return true;

  const email = String(input.email || '').trim().toLowerCase();
  if (email && LOW_INCOME_EMAIL_TLDS_OR_PATTERNS.some((re) => re.test(email))) return true;

  const hay = [input.channelTitle, input.description, email].filter(Boolean).join(' ');
  return LOW_INCOME_TEXT_RE.test(hay);
}

export function isEligibleCreatorLead(input: CreatorLeadCheckInput): boolean {
  if (input.hiddenSubscriberCount) return false;

  const rawSubs = input.subscribers ?? input.subscriberCount;
  const subs = Number(rawSubs);
  if (!Number.isFinite(subs) || subs < MIN_SUBSCRIBERS || subs > MAX_SUBSCRIBERS) {
    return false;
  }

  if (isBlockedEditorChannel(input)) return false;
  if (isBlockedLowIncomeRegion(input)) return false;

  const rawDate = input.lastUploadAt ?? input.publishedAt;
  if (!rawDate) return false;

  const ts = new Date(rawDate).getTime();
  if (!Number.isFinite(ts)) return false;

  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - MAX_UPLOAD_AGE_MONTHS);
  if (ts < cutoff.getTime()) return false;

  return Boolean(
    (input.channelUrl && String(input.channelUrl).trim()) ||
    (input.channelHandle && String(input.channelHandle).trim())
  );
}

export function formatChannelMention(
  channelTitle?: string | null,
  channelHandle?: string | null,
  channelUrl?: string | null
): string {
  const title = (channelTitle || '').trim();
  const handle = (channelHandle || '').trim().replace(/^@+/, '');
  const url = (channelUrl || '').trim();
  const handlePart = handle ? '@' + handle : '';
  const label = [title, handlePart].filter(Boolean).join(' ') || 'YouTube Channel';
  return url ? label + ' (' + url + ')' : label;
}

export function extractCreatorName(input: {
  creatorName?: string | null;
  ownerName?: string | null;
  channelOwner?: string | null;
  description?: string | null;
}): string {
  const blocked = /^(youtube|channel|official|hq|clips|shorts|media|studio|network|tv|podcast|gaming|edits|hub|archive|agency|management)$/i;
  const direct = (input.creatorName || input.ownerName || input.channelOwner || '').trim();
  if (direct && !blocked.test(direct)) {
    return direct;
  }

  const desc = (input.description || '').trim();
  const patterns = [
    /(?:hosted by|created by|founded by|produced by|edited by|my name is|i'm|i am)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/,
    /\bby\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\b/
  ];
  for (const re of patterns) {
    const match = desc.match(re);
    if (match && match[1] && !blocked.test(match[1].trim())) {
      return match[1].trim();
    }
  }

  return 'there';
}

export function buildFastGrowthPitch(params: {
  creatorName?: string | null;
  ownerName?: string | null;
  channelOwner?: string | null;
  description?: string | null;
  channelTitle?: string | null;
  channelHandle?: string | null;
  channelUrl?: string | null;
  subscribers?: unknown;
  offer?: string | null;
  senderName?: string | null;
}): string {
  const greetingName = extractCreatorName({
    creatorName: params.creatorName,
    ownerName: params.ownerName,
    channelOwner: params.channelOwner,
    description: params.description
  });

  const channelTitle = (params.channelTitle || '').trim() || 'your YouTube channel';
  const handleRaw = (params.channelHandle || '').trim().replace(/^@+/, '');
  const handlePart = handleRaw ? ' @' + handleRaw : '';
  const channelLabel = channelTitle + handlePart;

  const subsNum = Number(params.subscribers);
  const subsPart =
    Number.isFinite(subsNum) && subsNum >= MIN_SUBSCRIBERS && subsNum <= MAX_SUBSCRIBERS
      ? ' (' + subsNum.toLocaleString('en-US') + ' subscribers)'
      : '';

  const offerText = (
    params.offer || 'high-retention editing (Shorts, Reels, podcasts, and thumbnails)'
  ).trim();

  const channelUrl =
    (params.channelUrl || '').trim() ||
    (handleRaw ? 'https://www.youtube.com/@' + handleRaw : '');

  const linkLine = channelUrl ? 'Channel link: ' + channelUrl : '';
  const signOff = (params.senderName || 'Muhammad Usman').trim();

  return [
    'Hi ' + greetingName + ',',
    '',
    'I came across ' +
      channelLabel +
      subsPart +
      ' and really see strong potential to turn it into a fast-growing channel with best-in-class, high-impact editing \u2014 tighter pacing, stronger hooks, and ' +
      offerText +
      '.',
    '',
    'Open to a quick free sample edit on one of your recent clips?',
    linkLine,
    '',
    'Best,',
    signOff
  ]
    .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
    .join('\n');
}

export function normalizeAndValidateEmail(raw?: string | null): string | null {
  if (!raw) return null;
  let cleaned = String(raw).trim();
  try {
    cleaned = decodeURIComponent(cleaned);
  } catch {
    // keep raw cleaned value if malformed percent encoding exists
  }
  cleaned = cleaned.replace(/^mailto:/i, '').replace(/["'<>s]/g, '').toLowerCase();
  const valid = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(cleaned);
  if (!valid) return null;
  if (/^(noreply|no-reply|donotreply|mailer-daemon|postmaster)@/i.test(cleaned)) return null;
  if (LOW_INCOME_EMAIL_TLDS_OR_PATTERNS.some((re) => re.test(cleaned))) return null;
  return cleaned;
}

export function canAutoSendLead(input: {
  email?: string | null;
  verified?: boolean;
  channelUrl?: string | null;
  channelHandle?: string | null;
  sentToday?: number;
  dailyLimit?: number;
}): boolean {
  const email = (input.email || '').trim();
  if (!email || !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)) return false;
  if (LOW_INCOME_EMAIL_TLDS_OR_PATTERNS.some((re) => re.test(email))) return false;
  if (input.verified === false) return false;
  const hasChannel = Boolean((input.channelUrl && input.channelUrl.trim()) || (input.channelHandle && input.channelHandle.trim()));
  if (!hasChannel) return false;
  const limit = typeof input.dailyLimit === 'number' && input.dailyLimit > 0 ? input.dailyLimit : 25;
  const sent = typeof input.sentToday === 'number' ? input.sentToday : 0;
  return sent < limit;
}

export interface PlatformEmailFinderResult {
  email: string | null;
  verified: boolean;
  source: 'platform_finder' | 'normalized_fallback' | 'none';
  ownerName?: string;
}

export async function resolvePlatformEmailFinderLead(params: {
  email?: string | null;
  channelTitle?: string | null;
  channelHandle?: string | null;
  channelUrl?: string | null;
  description?: string | null;
}): Promise<PlatformEmailFinderResult> {
  const normalized = normalizeAndValidateEmail(params.email);
  if (!normalized) {
    return { email: null, verified: false, source: 'none' };
  }

  const extractedName = extractCreatorName({ description: params.description || '' });
  return {
    email: normalized,
    verified: false,
    source: 'normalized_fallback',
    ownerName: extractedName !== 'there' ? extractedName : undefined
  };
}
