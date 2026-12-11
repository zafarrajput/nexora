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
  safeCheck: 'PASSED' | 'BLOCKED_ADULT_CONTENT';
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

const BLOCKED_WORDS = ['adult', 'nsfw', 'porn', 'nude', 'xxx', '18+', 'explicit', 'erotic'];

export function containsAdultContent(text: string): boolean {
  const lower = text.toLowerCase();
  return BLOCKED_WORDS.some((w) => lower.includes(w));
}

export const RESTRICTED_AD_REGIONS = [
  'PK', 'SA', 'AE', 'QA', 'KW', 'BH', 'OM', 'EG', 'JO', 'ID', 'MY', 'BD', 'TR', 'IR', 'IQ',
];

export function isAdultAdAllowedInCountry(countryCode: string): boolean {
  const code = (countryCode || 'PK').toUpperCase().trim();
  return !RESTRICTED_AD_REGIONS.includes(code);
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

  if (containsAdultContent(clean)) {
    return [
      `NEXORA Safety Shield — BLOCKED`,
      `Adult or 18+ topics/media are blocked from generation and upload to protect your channel.`,
    ].join('\n');
  }

  if (lower.startsWith('approve')) {
    const targetId = clean.replace(/^approve[:\s-]*/i, '').trim();
    const item = targetId
      ? waApprovals.find((a) => a.email === email && a.id === targetId && a.status === 'PENDING')
      : waApprovals.find((a) => a.email === email && a.status === 'PENDING');

    if (!item) {
      return `No pending upload found to approve. Send "script <topic>" or "queue <topic>" first.`;
    }
    item.status = 'APPROVED';
    return [
      `APPROVED & UNLOCKED (${item.id})`,
      `Channel: ${item.channel}`,
      `Topic: ${item.topic}`,
      `Summary: ${item.summary}`,
      `Status: Ready for safe upload (visible on both PC & WhatsApp).`,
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
    const summary = `9:16 Bilingual Short (EN + UR hooks) • Safe-Zone Checked • Slot 19:00/20:30 PKT`;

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
      `Safety Check: PASSED (Zero adult/strike risk)`,
      `Reply "approve ${id}" on WhatsApp OR click Approve on your PC screen to allow upload.`,
    ].join('\n');
  }

  if (lower.startsWith('competitor') || lower.startsWith('compiteter')) {
    const niche = clean.replace(/^(competitor|compiteter)[:\s-]*/i, '').trim() || 'YouTube Shorts';
    return [
      `NEXORA Competitor Scan — ${niche}`,
      `• Gap: Competitors miss dual English+Urdu hooks at 19:00 & 20:30 PKT.`,
      `• Tip: Send "script <topic>" to queue a safe draft for approval.`,
    ].join('\n');
  }

  if (lower.startsWith('status') || lower.startsWith('mcn')) {
    const pendingCount = waApprovals.filter((a) => a.email === email && a.status === 'PENDING').length;
    return [
      `NEXORA MCN & Approval Status (${email})`,
      `• Dastaan-e-Fatah & V Toon Cartoons: Active (2x/day)`,
      `• Pending Upload Approvals: ${pendingCount}`,
      `• Geo Ad Filter: Restricted in banned regions, allowed only where legally permitted.`,
    ].join('\n');
  }

  return [
    `NEXORA WhatsApp Command Center (${email})`,
    `• script <topic> — Create draft & request upload approval`,
    `• approve — Approve pending video upload`,
    `• reject — Cancel pending upload`,
    `• competitor <niche> — Scan competitor gaps`,
    `• status — Check channels & pending approvals`,
  ].join('\n');
}
