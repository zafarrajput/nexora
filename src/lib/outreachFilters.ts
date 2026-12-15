export const MIN_SUBSCRIBERS = 100;
export const MAX_SUBSCRIBERS = 2000;
export const MAX_UPLOAD_AGE_MONTHS = 10;

export interface CreatorLeadCheckInput {
  subscribers?: unknown;
  subscriberCount?: unknown;
  hiddenSubscriberCount?: boolean;
  lastUploadAt?: string | number | Date | null;
  publishedAt?: string | number | Date | null;
  channelUrl?: string | null;
  channelHandle?: string | null;
  channelTitle?: string | null;
}

export function isEligibleCreatorLead(input: CreatorLeadCheckInput): boolean {
  if (input.hiddenSubscriberCount) return false;
  const rawSubs = input.subscribers ?? input.subscriberCount;
  const subs = Number(rawSubs);
  if (!Number.isFinite(subs) || subs < MIN_SUBSCRIBERS || subs > MAX_SUBSCRIBERS) return false;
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

export function formatChannelMention(channelTitle?: string | null, channelHandle?: string | null, channelUrl?: string | null): string {
  const title = (channelTitle || "").trim();
  const handle = (channelHandle || "").trim();
  const url = (channelUrl || "").trim();
  const handlePart = handle ? (handle.startsWith("@") ? handle : "@" + handle) : "";
  const label = [title, handlePart].filter(Boolean).join(" ") || "YouTube Channel";
  return url ? `${label} (${url})` : label;
}
