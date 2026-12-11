export interface WhatsAppBinding {
  phone: string;
  email: string;
  pcLabel: string;
  lastHeartbeat: number;
}

export interface CommandLog {
  id: string;
  phone: string;
  email: string;
  command: string;
  reply: string;
  timestamp: string;
  pcOnline: boolean;
}

export interface ApprovalItem {
  id: string;
  email: string;
  phone: string;
  channel: string;
  topic: string;
  summary: string;
  safeCheck: 'PASSED' | 'BLOCKED_POLICY';
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
}

const g = globalThis as unknown as {
  __nexoraWaBindings?: Map<string, WhatsAppBinding>;
  __nexoraWaLogs?: CommandLog[];
  __nexoraApprovals?: ApprovalItem[];
};

if (!g.__nexoraWaBindings) g.__nexoraWaBindings = new Map();
if (!g.__nexoraWaLogs) g.__nexoraWaLogs = [];
if (!g.__nexoraApprovals) g.__nexoraApprovals = [];

export const waBindings = g.__nexoraWaBindings;
export const waLogs = g.__nexoraWaLogs;
export const waApprovals = g.__nexoraApprovals;

const STRICT_BLOCKED_TERMS = [
  'adult', 'nsfw', 'porn', 'nude', 'xxx', '18+', 'explicit', 'erotic',
  'piracy', 'torrent', 'crack', 'warez', 'illegal', 'fraud', 'scam',
  'fake views', 'bot traffic', 'clickbait fraud', 'malware', 'phishing',
  'csam', 'self-harm', 'terrorism', 'drugs', 'weapons',
];

export function detectPolicyViolation(text: string): string | null {
  const lower = text.toLowerCase();
  const hit = STRICT_BLOCKED_TERMS.find((w) => lower.includes(w));
  return hit ? `Matched restricted policy/legal term: "${hit}"` : null;
}

export function containsAdultContent(text: string): boolean {
  return detectPolicyViolation(text) !== null;
}

export const RESTRICTED_AD_REGIONS = [
  'PK', 'SA', 'AE', 'QA', 'KW', 'BH', 'OM', 'EG', 'JO', 'ID', 'MY', 'BD', 'TR', 'IR', 'IQ',
];

export function isAdultAdAllowedInCountry(countryCode: string): boolean {
  const code = (countryCode || 'PK').toUpperCase().trim();
  // AdSense/AdMob strictly prohibits adult/explicit ads globally; geo-check also enforces local/religious bans.
  if (RESTRICTED_AD_REGIONS.includes(code)) return false;
  return false;
}

export function normalizePhone(raw: string): string {
  return raw.replace(/[^\d]/g, '');
}

export function isPcOnline(binding?: WhatsAppBinding): boolean {
  if (!binding) return false;
  return Date.now() - binding.lastHeartbeat < 90_000;
}

export function executeNexoraWhatsAppCommand(rawText: string, email: string, phone = ''): string {
  const clean = rawText.trim();
  const lower = clean.toLowerCase();

  const violation = detectPolicyViolation(clean);
  if (violation) {
    return [
      `NEXORA Auto-Guard — STRICTLY BLOCKED`,
      `Reason: ${violation}`,
      `Policy: Google AdSense / AdMob guidelines & international law enforced. No bypass allowed.`,
    ].join('\n');
  }

  if (lower.startsWith('approve')) {
    const targetId = clean.replace(/^approve[:\s-]*/i, '').trim();
    const item = targetId
      ? waApprovals.find((a) => a.email === email && a.id === targetId && a.status === 'PENDING')
      : waApprovals.find((a) => a.email === email && a.status === 'PENDING');

    if (!item) {
      return `No pending upload found to approve. Send "script <topic>" first.`;
    }
    item.status = 'APPROVED';
    return [
      `APPROVED & UNLOCKED (${item.id})`,
      `Channel: ${item.channel}`,
      `Topic: ${item.topic}`,
      `AdSense/AdMob Compliance: ${item.safeCheck}`,
    ].join('\n');
  }

  if (lower.startsWith('reject')) {
    const item = waApprovals.find((a) => a.email === email && a.status === 'PENDING');
    if (!item) return `No pending item to reject.`;
    item.status = 'REJECTED';
    return `REJECTED (${item.id}) — Upload cancelled for "${item.topic}".`;
  }

  if (lower.startsWith('script') || lower.startsWith('queue')) {
    const topic = clean.replace(/^(script|queue)[:\s-]*/i, '').trim() || 'Historical Strategy Short';
    const id = `APR-${String(waApprovals.length + 101)}`;
    const channel = topic.toLowerCase().includes('toon') || topic.toLowerCase().includes('dragon')
      ? 'V Toon Cartoons (@VToonCartoons)'
      : 'Dastaan-e-Fatah (@DastaanEFatah)';
    const summary = `9:16 Bilingual Short (EN + UR hooks) • AdSense/AdMob Safe • Slot 19:00/20:30 PKT`;

    waApprovals.unshift({
      id,
      email,
      phone,
      channel,
      topic,
      summary,
      safeCheck: 'PASSED',
      status: 'PENDING',
      createdAt: new Date().toLocaleTimeString(),
    });

    return [
      `APPROVAL REQUIRED (${id})`,
      `Channel: ${channel}`,
      `Topic: ${topic}`,
      `Details: ${summary}`,
      `AdSense/AdMob Check: PASSED`,
      `Reply "approve ${id}" on WhatsApp OR click Approve on your PC screen.`,
    ].join('\n');
  }

  if (lower.startsWith('competitor') || lower.startsWith('compiteter')) {
    const niche = clean.replace(/^(competitor|compiteter)[:\s-]*/i, '').trim() || 'YouTube Shorts';
    return [
      `NEXORA Competitor Scan — ${niche}`,
      `• Policy-safe gaps only (zero fake traffic/bot tactics).`,
      `• Send "script <topic>" to queue an AdSense-safe draft.`,
    ].join('\n');
  }

  if (lower.startsWith('status') || lower.startsWith('mcn')) {
    const pendingCount = waApprovals.filter((a) => a.email === email && a.status === 'PENDING').length;
    return [
      `NEXORA MCN & Compliance Status (${email})`,
      `• Channels: Dastaan-e-Fatah & V Toon Cartoons (Active, 2x/day)`,
      `• Pending Upload Approvals: ${pendingCount}`,
      `• Guard: Google AdSense/AdMob + International Law Auto-Block ACTIVE`,
    ].join('\n');
  }

  return [
    `NEXORA WhatsApp Command Center (${email})`,
    `• script <topic> — Safe draft + PC/WhatsApp approval`,
    `• approve — Approve pending upload`,
    `• reject — Reject pending upload`,
    `• competitor <niche> — Policy-safe competitor scan`,
    `• status — Check MCN & compliance shield`,
  ].join('\n');
}
