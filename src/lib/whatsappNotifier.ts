export type SentinelReportKind = 'ALERT' | 'DAILY_REPORT';

export type WhatsAppPayload = {
  kind: SentinelReportKind;
  summary: string;
  details: string;
  checkedAt: string;
};

let lastAlertSentAt = 0;
let lastDailySentAt = 0;

const ALERT_COOLDOWN_MS = 10 * 60 * 1000;      // max 1 attack alert every 10 mins
const DAILY_INTERVAL_MS = 24 * 60 * 60 * 1000; // once every 24 hours

function formatWhatsAppText(payload: WhatsAppPayload): string {
  const header =
    payload.kind === 'ALERT'
      ? '⚠️ NEXORA SENTINEL WARNING — CYBER / ROUTE ISSUE'
      : '🛡️ NEXORA SENTINEL — 24H DAILY REPORT';

  return [
    header,
    `Time: ${payload.checkedAt}`,
    `Summary: ${payload.summary}`,
    payload.details,
  ].join('\n');
}

async function dispatchWhatsAppMessage(text: string): Promise<{ sent: boolean; channel: string }> {
  const webhookUrl = process.env.WHATSAPP_WEBHOOK_URL?.trim();
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const token = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  const toPhone = process.env.WHATSAPP_OWNER_PHONE?.trim();

  // Option A: Meta WhatsApp Cloud API
  if (phoneId && token && toPhone) {
    const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: toPhone,
        type: 'text',
        text: { body: text },
      }),
    }).catch(() => null);

    if (res?.ok) return { sent: true, channel: 'whatsapp-cloud-api' };
  }

  // Option B: Custom Webhook / Bridge (Twilio wrapper, Make, n8n, etc.)
  if (webhookUrl) {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: toPhone || null,
        message: text,
      }),
    }).catch(() => null);

    if (res?.ok) return { sent: true, channel: 'whatsapp-webhook' };
  }

  return { sent: false, channel: 'not-configured' };
}

export async function notifyWhatsAppSentinel(
  payload: WhatsAppPayload,
  options?: { forceDaily?: boolean }
): Promise<{ sent: boolean; skipped?: string; channel: string }> {
  const now = Date.now();
  const text = formatWhatsAppText(payload);

  if (payload.kind === 'ALERT') {
    if (now - lastAlertSentAt < ALERT_COOLDOWN_MS) {
      return { sent: false, skipped: 'alert-cooldown', channel: 'throttled' };
    }
    const result = await dispatchWhatsAppMessage(text);
    if (result.sent) lastAlertSentAt = now;
    return result;
  }

  const dueDaily = options?.forceDaily || now - lastDailySentAt >= DAILY_INTERVAL_MS;
  if (!dueDaily) {
    return { sent: false, skipped: 'daily-not-due-yet', channel: 'schedule-wait' };
  }

  const result = await dispatchWhatsAppMessage(text);
  if (result.sent) lastDailySentAt = now;
  return result;
}