export interface MicroCreatorLead {
  channelId: string;
  channelTitle: string;
  channelUrl: string;
  subscribers: number;
  email: string;
  descriptionSnippet: string;
}

export function extractPublicEmails(text: string): string[] {
  if (!text) return [];
  const matches = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || [];
  const cleaned = matches
    .map((e) => e.trim().toLowerCase())
    .filter((e) => !e.endsWith(".png") && !e.endsWith(".jpg") && !e.endsWith(".webp"));
  return Array.from(new Set(cleaned));
}

export async function findYoutubeMicroCreators(opts: {
  query: string;
  maxSubscribers?: number;
  maxResults?: number;
}): Promise<MicroCreatorLead[]> {
  const apiKey = process.env.YOUTUBE_API_KEY?.trim();
  if (!apiKey) return [];

  const maxSubscribers = opts.maxSubscribers ?? 2000;
  const maxResults = Math.min(Math.max(opts.maxResults ?? 15, 1), 25);

  const searchUrl = new URL("https://www.googleapis.com/youtube/v3/search");
  searchUrl.searchParams.set("part", "snippet");
  searchUrl.searchParams.set("type", "channel");
  searchUrl.searchParams.set("q", opts.query);
  searchUrl.searchParams.set("maxResults", String(maxResults));
  searchUrl.searchParams.set("key", apiKey);

  const searchRes = await fetch(searchUrl.toString(), { cache: "no-store" });
  if (!searchRes.ok) return [];
  const searchData = (await searchRes.json()) as {
    items?: Array<{ id?: { channelId?: string } }>;
  };

  const channelIds = Array.from(
    new Set(
      (searchData.items || [])
        .map((it) => it?.id?.channelId)
        .filter((id): id is string => Boolean(id))
    )
  );
  if (channelIds.length === 0) return [];

  const channelsUrl = new URL("https://www.googleapis.com/youtube/v3/channels");
  channelsUrl.searchParams.set("part", "snippet,statistics");
  channelsUrl.searchParams.set("id", channelIds.join(","));
  channelsUrl.searchParams.set("key", apiKey);

  const chRes = await fetch(channelsUrl.toString(), { cache: "no-store" });
  if (!chRes.ok) return [];
  const chData = (await chRes.json()) as {
    items?: Array<{
      id: string;
      snippet?: { title?: string; description?: string; customUrl?: string };
      statistics?: { subscriberCount?: string; hiddenSubscriberCount?: boolean };
    }>;
  };

  const leads: MicroCreatorLead[] = [];
  for (const ch of chData.items || []) {
    const hidden = Boolean(ch.statistics?.hiddenSubscriberCount);
    const subs = Number(ch.statistics?.subscriberCount ?? NaN);
    if (hidden || Number.isNaN(subs) || subs > maxSubscribers) continue;

    const desc = ch.snippet?.description || "";
    const emails = extractPublicEmails(desc);
    if (emails.length === 0) continue;

    const handle = ch.snippet?.customUrl
      ? `https://www.youtube.com/${ch.snippet.customUrl.replace(/^@/, "@")}`
      : `https://www.youtube.com/channel/${ch.id}`;

    leads.push({
      channelId: ch.id,
      channelTitle: ch.snippet?.title || "YouTube Creator",
      channelUrl: handle,
      subscribers: subs,
      email: emails[0],
      descriptionSnippet: desc.slice(0, 180).replace(/\s+/g, " ").trim(),
    });
  }

  return leads;
}
