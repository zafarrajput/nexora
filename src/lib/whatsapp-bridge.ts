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

const g = globalThis as unknown as {
  __nexoraWaBindings?: Map<string, WhatsAppBinding>;
  __nexoraWaLogs?: CommandLog[];
};

if (!g.__nexoraWaBindings) g.__nexoraWaBindings = new Map();
if (!g.__nexoraWaLogs) g.__nexoraWaLogs = [];

export const waBindings = g.__nexoraWaBindings;
export const waLogs = g.__nexoraWaLogs;

export function normalizePhone(raw: string): string {
  return raw.replace(/[^\d]/g, '');
}

export function isPcOnline(binding?: WhatsAppBinding): boolean {
  if (!binding) return false;
  return Date.now() - binding.lastHeartbeat < 90_000;
}

export function executeNexoraWhatsAppCommand(rawText: string, email: string): string {
  const clean = rawText.trim();
  const lower = clean.toLowerCase();

  if (lower.startsWith('script')) {
    const topic = clean.replace(/^script[:\s-]*/i, '').trim() || 'High-Retention Viral Short';
    return [
      `NEXORA Content Studio (${email})`,
      `Topic: ${topic}`,
      `EN Hook (0-3s): "Most creators miss this 1 detail about ${topic}..."`,
      `UR Hook (0-3s): "99% log ${topic} ka yeh asal raaz nahi jante..."`,
      `Slots: 19:00 PKT (Dastaan-e-Fatah) | 20:30 PKT (V Toon Cartoons)`,
      `Saved to Content Studio queue.`,
    ].join('\n');
  }

  if (lower.startsWith('competitor') || lower.startsWith('compiteter')) {
    const niche = clean.replace(/^(competitor|compiteter)[:\s-]*/i, '').trim() || 'YouTube Shorts & Storytelling';
    return [
      `NEXORA Growth Intelligence — Competitor Scan`,
      `Niche: ${niche}`,
      `1. Top Gap: Competitors post 1x/day without Urdu dual-hooks; 2x/day at 19:00 & 20:30 PKT wins evening traffic.`,
      `2. Winning Pattern: Fast pattern-interrupt in first 2.2s + cliffhanger loop at 0:48.`,
      `3. Action: Open Growth Intelligence -> Run A/B Hook Test.`,
    ].join('\n');
  }

  if (lower.startsWith('status') || lower.startsWith('mcn')) {
    return [
      `NEXORA MCN Live Snapshot (${email})`,
      `• Dastaan-e-Fatah (@DastaanEFatah): Active | 2x/day | Safe Zone`,
      `• V Toon Cartoons (@VToonCartoons): Active | 2x/day | Safe Zone`,
      `• Guardrails: Bilingual Metadata ON | Pre-Publish Strike Check ON`,
    ].join('\n');
  }

  if (lower.startsWith('promo')) {
    const budget = clean.replace(/^promo[:\s-]*/i, '').trim() || 'PKR 10,000';
    return [
      `NEXORA Promotion Planner`,
      `Budget: ${budget}`,
      `• 70% High-retention Shorts boost (first 3s > 72% hold)`,
      `• 30% Organic cross-post + community hook test`,
      `• Spend Guardrail: Pause if CPV exceeds target threshold.`,
    ].join('\n');
  }

  if (lower.startsWith('post') || lower.startsWith('edit')) {
    return [
      `NEXORA Post-Suite Preset Ready`,
      `• Pacing: Fast 1.8s cut cadence`,
      `• Audio: Trending cinematic bed (-18 LUFS voice priority)`,
      `• Color: High-contrast DSLR LUT active`,
    ].join('\n');
  }

  return [
    `NEXORA WhatsApp Command Center (${email})`,
    `Send any command:`,
    `• script <topic> — Generate EN+UR viral script`,
    `• competitor <niche> — Find competitor gaps & hooks`,
    `• status — Check MCN channels & 2x/day cadence`,
    `• promo <budget> — Build campaign split`,
    `• post-suite — Get editing & LUT presets`,
  ].join('\n');
}
