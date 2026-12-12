import crypto from "crypto";
import { NEWS_ARTICLES } from "../src/data/newsData";

export interface OfficialRssSource {
  id: string;
  name: string;
  category: string;
  feedUrl: string;
  siteUrl: string;
  badge: string;
}

export interface RssNewsItem {
  id: string;
  slug: string;
  title: string;
  link: string;
  summary: string;
  publishedAt: string; // ISO string
  displayDate: string;
  sourceId: string;
  sourceName: string;
  sourceSiteUrl: string;
  category: string;
  author: string;
  isOfficial: true;
}

export interface RssFeedPayload {
  items: RssNewsItem[];
  sources: Array<{
    id: string;
    name: string;
    category: string;
    siteUrl: string;
    itemCount: number;
    status: "synced" | "unavailable";
  }>;
  lastUpdated: string;
  nextAutoRefreshMinutes: number;
}

// Strictly allowlisted official AI research labs & premier AI news RSS/Atom feeds
export const OFFICIAL_AI_RSS_SOURCES: OfficialRssSource[] = [
  {
    id: "openai",
    name: "OpenAI Official",
    category: "Frontier Labs",
    feedUrl: "https://openai.com/news/rss.xml",
    siteUrl: "https://openai.com/news",
    badge: "Official Lab",
  },
  {
    id: "google-ai",
    name: "Google AI Blog",
    category: "Frontier Labs",
    feedUrl: "https://blog.google/technology/ai/rss/",
    siteUrl: "https://blog.google/technology/ai/",
    badge: "Official Lab",
  },
  {
    id: "deepmind",
    name: "Google DeepMind",
    category: "Research",
    feedUrl: "https://deepmind.google/blog/rss.xml",
    siteUrl: "https://deepmind.google/discover/blog/",
    badge: "Official Lab",
  },
  {
    id: "huggingface",
    name: "Hugging Face",
    category: "Open Source AI",
    feedUrl: "https://huggingface.co/blog/feed.xml",
    siteUrl: "https://huggingface.co/blog",
    badge: "Open Weights",
  },
  {
    id: "microsoft-ai",
    name: "Microsoft AI",
    category: "Enterprise AI",
    feedUrl: "https://blogs.microsoft.com/ai/feed/",
    siteUrl: "https://blogs.microsoft.com/ai/",
    badge: "Official Lab",
  },
  {
    id: "aws-ml",
    name: "AWS Machine Learning",
    category: "Cloud & Infra",
    feedUrl: "https://aws.amazon.com/blogs/machine-learning/feed/",
    siteUrl: "https://aws.amazon.com/blogs/machine-learning/",
    badge: "Official Cloud",
  },
  {
    id: "mit-ai",
    name: "MIT News AI",
    category: "Research",
    feedUrl: "https://news.mit.edu/topic/mitartificial-intelligence2-rss.xml",
    siteUrl: "https://news.mit.edu/topic/artificial-intelligence2",
    badge: "University Research",
  },
  {
    id: "nvidia-ai",
    name: "NVIDIA Blog",
    category: "Hardware & Models",
    feedUrl: "https://blogs.nvidia.com/feed/",
    siteUrl: "https://blogs.nvidia.com/",
    badge: "Official Lab",
  },
  {
    id: "techcrunch-ai",
    name: "TechCrunch AI",
    category: "Industry News",
    feedUrl: "https://techcrunch.com/category/artificial-intelligence/feed/",
    siteUrl: "https://techcrunch.com/category/artificial-intelligence/",
    badge: "Tech Press",
  },
];

const CACHE_TTL_MS = 30 * 60 * 1000; // Auto-refresh on demand every 30 minutes (scale-to-zero safe)
const STALE_SERVE_MAX_MS = 24 * 60 * 60 * 1000; // Serve cached items instantly while revalidating
const MANUAL_REFRESH_COOLDOWN_MS = 2 * 60 * 1000; // 2 min global cooldown on forced refreshes
const FETCH_TIMEOUT_MS = 7000;
const MAX_FEED_BYTES = 1.5 * 1024 * 1024; // 1.5 MB per feed cap
const MAX_ITEMS_PER_SOURCE = 8;
const MAX_TOTAL_ITEMS = 60;

let cachedPayload: RssFeedPayload | null = null;
let lastFetchedMs = 0;
let lastManualRefreshMs = 0;
let inflightRefresh: Promise<RssFeedPayload> | null = null;

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_m, code) => {
      const n = Number(code);
      return Number.isFinite(n) && n >= 32 && n <= 0x10ffff ? String.fromCodePoint(n) : "";
    })
    .replace(/&#x([0-9a-f]+);/gi, (_m, hex) => {
      const n = parseInt(hex, 16);
      return Number.isFinite(n) && n >= 32 && n <= 0x10ffff ? String.fromCodePoint(n) : "";
    });
}

function stripHtmlToPlainText(raw: string, maxLen: number): string {
  const decoded = decodeHtmlEntities(raw);
  const withoutTags = decoded
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (withoutTags.length <= maxLen) return withoutTags;
  return `${withoutTags.slice(0, maxLen - 1).trimEnd()}…`;
}

function getSafeHttpUrl(raw: string): string | null {
  const trimmed = decodeHtmlEntities(raw).trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function extractTagContent(block: string, tagName: string): string {
  const re = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, "i");
  const match = block.match(re);
  return match ? match[1].trim() : "";
}

function extractAtomLink(entryBlock: string): string {
  const altMatch = entryBlock.match(
    /<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["'][^>]*\/?>/i
  );
  if (altMatch?.[1]) return altMatch[1];
  const hrefFirstAlt = entryBlock.match(
    /<link[^>]*href=["']([^"']+)["'][^>]*rel=["']alternate["'][^>]*\/?>/i
  );
  if (hrefFirstAlt?.[1]) return hrefFirstAlt[1];
  const anyHref = entryBlock.match(/<link[^>]*href=["']([^"']+)["'][^>]*\/?>/i);
  if (anyHref?.[1]) return anyHref[1];
  return extractTagContent(entryBlock, "link");
}

function formatDisplayDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Recent";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function parseDateSafe(raw: string): string {
  if (!raw) return new Date().toISOString();
  const parsed = new Date(raw.trim());
  if (Number.isNaN(parsed.getTime())) return new Date().toISOString();
  return parsed.toISOString();
}

export function slugifyText(input: string, maxLen = 68): string {
  const normalized = input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (normalized.length <= maxLen) return normalized || "ai-update";
  const cut = normalized.slice(0, maxLen);
  const lastDash = cut.lastIndexOf("-");
  return (lastDash > 24 ? cut.slice(0, lastDash) : cut).replace(/-+$/g, "") || "ai-update";
}

function buildOfficialStorySlug(sourceId: string, title: string): string {
  const cleanTitle = slugifyText(title, 64);
  if (cleanTitle.startsWith(`${sourceId}-`)) return cleanTitle;
  return `${sourceId}-${cleanTitle}`;
}

function parseFeedXml(xml: string, source: OfficialRssSource): RssNewsItem[] {
  const items: RssNewsItem[] = [];

  // RSS 2.0 <item> blocks
  const rssMatches = xml.match(/<item(?:\s[^>]*)?>[\s\S]*?<\/item>/gi) || [];
  for (const block of rssMatches.slice(0, MAX_ITEMS_PER_SOURCE)) {
    const rawTitle = extractTagContent(block, "title");
    const rawLink = extractTagContent(block, "link") || extractTagContent(block, "guid");
    const rawDesc =
      extractTagContent(block, "description") ||
      extractTagContent(block, "content:encoded") ||
      extractTagContent(block, "summary");
    const rawDate =
      extractTagContent(block, "pubDate") ||
      extractTagContent(block, "dc:date") ||
      extractTagContent(block, "published");
    const rawAuthor =
      extractTagContent(block, "dc:creator") ||
      extractTagContent(block, "author") ||
      source.name;

    const title = stripHtmlToPlainText(rawTitle, 180);
    const link = getSafeHttpUrl(rawLink);
    if (!title || !link) continue;

    const publishedAt = parseDateSafe(stripHtmlToPlainText(rawDate, 60));
    const summary =
      stripHtmlToPlainText(rawDesc, 320) ||
      `Official announcement and technical update from ${source.name}.`;

    const linkHash = crypto.createHash("sha256").update(link).digest("hex").slice(0, 16);
    items.push({
      id: `${source.id}-${linkHash}`,
      slug: buildOfficialStorySlug(source.id, title),
      title,
      link,
      summary,
      publishedAt,
      displayDate: formatDisplayDate(publishedAt),
      sourceId: source.id,
      sourceName: source.name,
      sourceSiteUrl: source.siteUrl,
      category: source.category,
      author: stripHtmlToPlainText(rawAuthor, 60) || source.name,
      isOfficial: true,
    });
  }

  if (items.length > 0) return items;

  // Atom 1.0 <entry> blocks
  const atomMatches = xml.match(/<entry(?:\s[^>]*)?>[\s\S]*?<\/entry>/gi) || [];
  for (const block of atomMatches.slice(0, MAX_ITEMS_PER_SOURCE)) {
    const rawTitle = extractTagContent(block, "title");
    const rawLink = extractAtomLink(block);
    const rawSummary =
      extractTagContent(block, "summary") || extractTagContent(block, "content");
    const rawDate =
      extractTagContent(block, "published") || extractTagContent(block, "updated");
    const authorBlock = extractTagContent(block, "author");
    const rawAuthor = extractTagContent(authorBlock, "name") || source.name;

    const title = stripHtmlToPlainText(rawTitle, 180);
    const link = getSafeHttpUrl(rawLink);
    if (!title || !link) continue;

    const publishedAt = parseDateSafe(stripHtmlToPlainText(rawDate, 60));
    const summary =
      stripHtmlToPlainText(rawSummary, 320) ||
      `Official publication from ${source.name}.`;

    const linkHash = crypto.createHash("sha256").update(link).digest("hex").slice(0, 16);
    items.push({
      id: `${source.id}-${linkHash}`,
      slug: buildOfficialStorySlug(source.id, title),
      title,
      link,
      summary,
      publishedAt,
      displayDate: formatDisplayDate(publishedAt),
      sourceId: source.id,
      sourceName: source.name,
      sourceSiteUrl: source.siteUrl,
      category: source.category,
      author: stripHtmlToPlainText(rawAuthor, 60) || source.name,
      isOfficial: true,
    });
  }

  return items;
}

async function fetchSingleOfficialFeed(
  source: OfficialRssSource
): Promise<{ source: OfficialRssSource; items: RssNewsItem[]; ok: boolean }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(source.feedUrl, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "User-Agent": "HimexaOfficialNewsBot/1.0 (+https://himexa-ai)",
        Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.1",
      },
    });

    if (!response.ok) {
      return { source, items: [], ok: false };
    }

    const contentLength = Number(response.headers.get("content-length") || 0);
    if (contentLength > MAX_FEED_BYTES) {
      return { source, items: [], ok: false };
    }

    const xmlText = (await response.text()).slice(0, MAX_FEED_BYTES);
    const items = parseFeedXml(xmlText, source);
    return { source, items, ok: items.length > 0 };
  } catch {
    return { source, items: [], ok: false };
  } finally {
    clearTimeout(timeout);
  }
}

async function refreshAllOfficialFeeds(): Promise<RssFeedPayload> {
  const results = await Promise.all(
    OFFICIAL_AI_RSS_SOURCES.map((source) => fetchSingleOfficialFeed(source))
  );

  const seenLinks = new Set<string>();
  const seenSlugs = new Set<string>(NEWS_ARTICLES.map((a) => a.slug));
  const allItems: RssNewsItem[] = [];
  const sourceSummaries: RssFeedPayload["sources"] = [];

  for (const res of results) {
    let added = 0;
    for (const item of res.items) {
      const key = item.link.replace(/\/+$/, "").toLowerCase();
      if (!seenLinks.has(key)) {
        seenLinks.add(key);
        let uniqueSlug = item.slug;
        let suffix = 2;
        while (seenSlugs.has(uniqueSlug)) {
          uniqueSlug = `${item.slug}-${suffix}`;
          suffix++;
        }
        seenSlugs.add(uniqueSlug);
        allItems.push({ ...item, slug: uniqueSlug });
        added++;
      }
    }
    sourceSummaries.push({
      id: res.source.id,
      name: res.source.name,
      category: res.source.category,
      siteUrl: res.source.siteUrl,
      itemCount: added,
      status: res.ok && added > 0 ? "synced" : "unavailable",
    });
  }

  allItems.sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  const payload: RssFeedPayload = {
    items: allItems.slice(0, MAX_TOTAL_ITEMS),
    sources: sourceSummaries,
    lastUpdated: new Date().toISOString(),
    nextAutoRefreshMinutes: Math.round(CACHE_TTL_MS / 60000),
  };

  cachedPayload = payload;
  lastFetchedMs = Date.now();
  return payload;
}

function triggerSingleflightRefresh(): Promise<RssFeedPayload> {
  if (!inflightRefresh) {
    inflightRefresh = refreshAllOfficialFeeds().finally(() => {
      inflightRefresh = null;
    });
  }
  return inflightRefresh;
}

export async function getOfficialAiNews(forceRefresh = false): Promise<RssFeedPayload> {
  const now = Date.now();
  const ageMs = cachedPayload ? now - lastFetchedMs : Infinity;
  const isFresh = Boolean(cachedPayload && ageMs < CACHE_TTL_MS);
  const canServeStale = Boolean(cachedPayload && ageMs < STALE_SERVE_MAX_MS);
  const allowManual = forceRefresh && now - lastManualRefreshMs >= MANUAL_REFRESH_COOLDOWN_MS;

  if (isFresh && !allowManual && cachedPayload) {
    return cachedPayload;
  }

  if (allowManual) {
    lastManualRefreshMs = now;
    return triggerSingleflightRefresh();
  }

  // Stale-while-revalidate: serve immediately at zero latency, refresh once in background
  if (canServeStale && cachedPayload) {
    triggerSingleflightRefresh().catch(() => {
      // Non-fatal background revalidation
    });
    return cachedPayload;
  }

  return triggerSingleflightRefresh();
}

export function getCachedOfficialAiNewsSync(): RssFeedPayload | null {
  return cachedPayload;
}

export async function findOfficialNewsBySlug(slug: string): Promise<RssNewsItem | null> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!cleanSlug) return null;
  const payload = await getOfficialAiNews(false);
  return payload.items.find((item) => item.slug === cleanSlug) || null;
}

// Intentionally no persistent setInterval so serverless/Cloud Run instances scale cleanly to zero when idle.
export function startOfficialRssAutoUpdater(): void {
  // On-demand stale-while-revalidate handles automatic updates whenever visitors or crawlers arrive.
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function buildOfficialOutboundRssXml(baseUrl: string): Promise<string> {
  const liveFeed = await getOfficialAiNews(false);
  const lastBuildDate = new Date().toUTCString();

  const editorialEntries = NEWS_ARTICLES.map((article) => ({
    title: article.title,
    link: `${baseUrl}/ai-news/${article.slug}`,
    guid: `${baseUrl}/ai-news/${article.slug}`,
    description: article.desc,
    pubDate: new Date(`${article.datePublished}T08:00:00Z`).toUTCString(),
    category: article.category,
    author: article.author,
    timestamp: new Date(`${article.datePublished}T08:00:00Z`).getTime(),
  }));

  const officialWireEntries = liveFeed.items.slice(0, 30).map((item) => ({
    title: `[${item.sourceName}] ${item.title}`,
    link: `${baseUrl}/ai-news/${item.slug}`,
    guid: `${baseUrl}/ai-news/${item.slug}`,
    description: item.summary,
    pubDate: new Date(item.publishedAt).toUTCString(),
    category: item.category,
    author: item.sourceName,
    timestamp: new Date(item.publishedAt).getTime(),
  }));

  const combined = [...officialWireEntries, ...editorialEntries]
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 45);

  const itemsXml = combined
    .map(
      (entry) => `    <item>
      <title>${escapeXml(entry.title)}</title>
      <link>${escapeXml(entry.link)}</link>
      <guid isPermaLink="true">${escapeXml(entry.guid)}</guid>
      <pubDate>${escapeXml(entry.pubDate)}</pubDate>
      <category>${escapeXml(entry.category)}</category>
      <author>${escapeXml(entry.author)}</author>
      <description>${escapeXml(entry.description)}</description>
    </item>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Himexa Official AI News &amp; Global Lab Wire</title>
    <link>${escapeXml(`${baseUrl}/ai-news`)}</link>
    <description>Auto-updated official AI research announcements, global model releases, and Nepal AI ecosystem briefings curated by Himexa.</description>
    <language>en-np</language>
    <lastBuildDate>${escapeXml(lastBuildDate)}</lastBuildDate>
    <ttl>15</ttl>
    <atom:link href="${escapeXml(`${baseUrl}/rss.xml`)}" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>`;
}
