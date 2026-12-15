export function isUsableCreatorName(value?: string | null): boolean {
  if (!value) return false;
  const cleaned = String(value).replace(/\s+/g, ' ').trim();
  if (!cleaned) return false;
  const lower = cleaned.toLowerCase();
  if (['undefined', 'null', 'nan', 'n/a', 'none', 'unknown', 'admin', 'adm', 'info', 'support', 'contact', 'hello', 'team'].includes(lower)) return false;
  if (cleaned.includes('@') || cleaned.length < 2) return false;
  return true;
}

export function extractNameFromEmail(email?: string | null): string | null {
  if (!email || !email.includes('@')) return null;
  const local = email.split('@')[0].split('+')[0];
  const parts = local.split(/[._-]+/).filter(Boolean);
  const generic = new Set(['adm', 'admin', 'info', 'mail', 'contact', 'support', 'hello', 'team', 'yt', 'youtube', 'official', 'tv', 'hq']);
  const candidate = parts.find((p) => !/^\d+$/.test(p) && !generic.has(p.toLowerCase()) && p.length >= 2);
  if (!candidate) return null;
  const clean = candidate.replace(/\d+/g, '');
  if (clean.length < 2) return null;
  return clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase();
}

export function resolveCreatorGreetingName(input: {
  ownerName?: string | null;
  creatorName?: string | null;
  channelTitle?: string | null;
  email?: string | null;
}): string {
  for (const val of [input.ownerName, input.creatorName]) {
    if (isUsableCreatorName(val)) return String(val).replace(/\s+/g, ' ').trim().split(/\s+/)[0];
  }
  if (isUsableCreatorName(input.channelTitle)) return String(input.channelTitle).replace(/\s+/g, ' ').trim();
  return extractNameFromEmail(input.email) ?? 'there';
}

export function resolveCreatorSubjectLabel(input: {
  channelTitle?: string | null;
  ownerName?: string | null;
  creatorName?: string | null;
  email?: string | null;
}): string {
  if (isUsableCreatorName(input.channelTitle)) return String(input.channelTitle).replace(/\s+/g, ' ').trim();
  const greeting = resolveCreatorGreetingName(input);
  return greeting === 'there' ? 'your channel' : greeting;
}
export function sanitizeEmailAddress(email?: string | null): string {
  if (!email) return '';
  let v = String(email).trim();
  try { v = decodeURIComponent(v); } catch {}
  v = v.replace(/["'<>\s]+/g, '').toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v)) return '';
  return v;
}

export function cleanOutreachCopy(text?: string | null): string {
  if (!text) return '';
  return String(text)
    .replace(/\bundefined\b|\bnull\b/gi, '')
    .replace(/\s+\?/g, '?')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}
