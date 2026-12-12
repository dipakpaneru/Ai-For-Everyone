import express from "express";
import fs from "fs";
import path from "path";
import zlib from "zlib";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import OpenAI from "openai";
import dotenv from "dotenv";
import { INDUSTRIES, PROMPTS } from "./src/data/curatedData";
import { EDUCATION_TOOLS, WORLD_REGIONS, COUNTRY_TO_REGION } from "./src/data/educationTools";
import { NEWS_ARTICLES } from "./src/data/newsData";
import {
  getOfficialAiNews,
  getCachedOfficialAiNewsSync,
  findOfficialNewsBySlug,
  buildOfficialOutboundRssXml,
  startOfficialRssAutoUpdater,
} from "./server/rssService";
import {
  searchOfficialEducationSources,
  sanitizeEducationQuery,
  buildGoogleOfficialEducationLinks,
  type OfficialEducationSourceId,
} from "./server/educationSearchService";

dotenv.config();

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", true);
app.use(express.json({ limit: "64kb" }));

const PUBLIC_SUBDOMAIN_URL =
  "https://ais-pre-43qyb5wlguj7e7bbm6k5hn-15290300820.asia-southeast1.run.app";

const NOINDEX_PATHS = new Set(["/dashboard", "/login"]);

// Security & Technical SEO headers (iframe & Firebase Google Sign-In popup safe)
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-DNS-Prefetch-Control", "off");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()");
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
  const proto = (req.headers["x-forwarded-proto"] as string)?.split(",")[0]?.trim();
  if (proto === "https" || req.secure) {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  if (req.path.startsWith("/api/")) {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
  } else if (NOINDEX_PATHS.has(req.path)) {
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
  } else if (!/\.[a-z0-9]{2,5}$/i.test(req.path)) {
    res.setHeader(
      "X-Robots-Tag",
      "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1"
    );
  }
  next();
});

// Permanent 301 redirects from legacy routes to clean SEO URL slugs (preserving query strings)
function redirectWithQuery(targetPath: string) {
  return (req: express.Request, res: express.Response) => {
    const qIndex = req.originalUrl.indexOf("?");
    const qs = qIndex >= 0 ? req.originalUrl.slice(qIndex) : "";
    res.redirect(301, `${targetPath}${qs}`);
  };
}

app.get("/tools", redirectWithQuery("/ai-tools"));
app.get("/industries", redirectWithQuery("/ai-industries"));
app.get("/industries/:id", (req, res) => {
  const safeId = encodeURIComponent(req.params.id);
  const qIndex = req.originalUrl.indexOf("?");
  const qs = qIndex >= 0 ? req.originalUrl.slice(qIndex) : "";
  res.redirect(301, `/ai-industries/${safeId}${qs}`);
});
app.get("/learn", redirectWithQuery("/learn-ai"));
app.get("/prompts", redirectWithQuery("/ai-prompts"));
app.get("/marketplace", redirectWithQuery("/ai-marketplace"));
app.get("/market", redirectWithQuery("/ai-marketplace"));
app.get("/media", redirectWithQuery("/ai-news"));
app.get("/media/:slug", (req, res) => {
  const safeSlug = encodeURIComponent(req.params.slug);
  const qIndex = req.originalUrl.indexOf("?");
  const qs = qIndex >= 0 ? req.originalUrl.slice(qIndex) : "";
  res.redirect(301, `/ai-news/${safeSlug}${qs}`);
});
app.get("/community", redirectWithQuery("/ai-community"));
app.get("/srs", redirectWithQuery("/ai-flashcards"));
app.get("/chat", redirectWithQuery("/ai-copilot"));
app.get("/prd", redirectWithQuery("/product-blueprint"));
app.get("/about", redirectWithQuery("/product-blueprint"));
app.get("/search", redirectWithQuery("/education-search"));
app.get("/privacy", redirectWithQuery("/privacy-policy"));
app.get("/terms", redirectWithQuery("/terms-of-use"));

const PORT = Number(process.env.PORT) || 3000;
const SAFE_HOST_RE = /^[a-z0-9.-]+(?::\d{1,5})?$/i;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function getSafeRequestHost(req: express.Request): string | null {
  const forwardedHost = (req.headers["x-forwarded-host"] as string)?.split(",")[0]?.trim();
  const rawHost = forwardedHost || (req.headers.host || "").trim();
  if (rawHost && SAFE_HOST_RE.test(rawHost) && !rawHost.includes("..")) {
    return rawHost;
  }
  return null;
}

function getBaseUrl(req: express.Request): string {
  const host = getSafeRequestHost(req);
  if (host && !host.startsWith("localhost") && !host.startsWith("127.0.0.1")) {
    const rawProto = ((req.headers["x-forwarded-proto"] as string)?.split(",")[0]?.trim() || "https").toLowerCase();
    const proto = rawProto === "http" || rawProto === "https" ? rawProto : "https";
    return `${proto}://${host}`.replace(/\/+$/, "");
  }
  if (process.env.APP_URL) {
    try {
      const parsed = new URL(process.env.APP_URL);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return parsed.origin;
      }
    } catch {
      // Fallback below
    }
  }
  return PUBLIC_SUBDOMAIN_URL;
}

// Lightweight native gzip compression + bounded response cache for zero-cost bandwidth scaling
interface CachedResponseEntry {
  body: string;
  gzipped: Buffer;
  expiresAt: number;
}
const textResponseCache = new Map<string, CachedResponseEntry>();
const MAX_TEXT_CACHE_ENTRIES = 24;

function sendCompressed(
  req: express.Request,
  res: express.Response,
  body: string,
  contentType: string,
  cacheControl: string,
  preGzipped?: Buffer
) {
  res.setHeader("Content-Type", contentType);
  res.setHeader("Cache-Control", cacheControl);
  res.setHeader("Vary", "Accept-Encoding");
  const acceptEncoding = String(req.headers["accept-encoding"] || "");
  if (acceptEncoding.includes("gzip") && body.length > 1024) {
    const gz = preGzipped ?? zlib.gzipSync(body, { level: 6 });
    res.setHeader("Content-Encoding", "gzip");
    res.send(gz);
  } else {
    res.send(body);
  }
}

async function sendMemoizedCompressed(
  req: express.Request,
  res: express.Response,
  cacheKey: string,
  ttlMs: number,
  contentType: string,
  cacheControl: string,
  builder: () => string | Promise<string>
) {
  const now = Date.now();
  const cached = textResponseCache.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    sendCompressed(req, res, cached.body, contentType, cacheControl, cached.gzipped);
    return;
  }
  const body = await builder();
  const gzipped = zlib.gzipSync(body, { level: 6 });
  if (textResponseCache.size >= MAX_TEXT_CACHE_ENTRIES) {
    const oldestKey = textResponseCache.keys().next().value;
    if (oldestKey) textResponseCache.delete(oldestKey);
  }
  textResponseCache.set(cacheKey, { body, gzipped, expiresAt: now + ttlMs });
  sendCompressed(req, res, body, contentType, cacheControl, gzipped);
}

// Technical SEO: robots.txt welcoming search & AI search crawlers
app.get("/robots.txt", (req, res) => {
  const baseUrl = getBaseUrl(req);
  const robots = [
    "User-agent: *",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /dashboard",
    "Disallow: /login",
    "",
    "# AI Search & Retrieval Crawlers (GEO / AEO)",
    "User-agent: GPTBot",
    "Allow: /",
    "User-agent: OAI-SearchBot",
    "Allow: /",
    "User-agent: ChatGPT-User",
    "Allow: /",
    "User-agent: ClaudeBot",
    "Allow: /",
    "User-agent: PerplexityBot",
    "Allow: /",
    "User-agent: Google-Extended",
    "Allow: /",
    "User-agent: Applebot-Extended",
    "Allow: /",
    "",
    `Sitemap: ${baseUrl}/sitemap.xml`,
    `# Official RSS Feed: ${baseUrl}/rss.xml`,
    `# AI Context: ${baseUrl}/llms.txt`,
  ].join("\n");

  sendCompressed(
    req,
    res,
    robots,
    "text/plain; charset=utf-8",
    "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400"
  );
});

// Official auto-updated RSS 2.0 feed for Himexa Media & Global Official AI News
async function handleOutboundRss(req: express.Request, res: express.Response) {
  try {
    const baseUrl = getBaseUrl(req);
    await sendMemoizedCompressed(
      req,
      res,
      `rss:${baseUrl}`,
      15 * 60 * 1000,
      "application/rss+xml; charset=utf-8",
      "public, max-age=900, s-maxage=1800, stale-while-revalidate=3600",
      () => buildOfficialOutboundRssXml(baseUrl)
    );
  } catch (error) {
    console.error("Error generating RSS feed:", error);
    res.status(500).type("text/plain").send("Unable to generate RSS feed right now.");
  }
}

app.get("/rss.xml", handleOutboundRss);
app.get("/feed.xml", handleOutboundRss);

// JSON API for auto-updated official AI lab & newsroom RSS stories
app.get("/api/news/rss", async (req, res) => {
  try {
    const forceRefresh = req.query.refresh === "1" || req.query.refresh === "true";
    const payload = await getOfficialAiNews(forceRefresh);
    sendCompressed(
      req,
      res,
      JSON.stringify(payload),
      "application/json; charset=utf-8",
      forceRefresh
        ? "private, no-cache"
        : "public, max-age=300, s-maxage=1800, stale-while-revalidate=3600"
    );
  } catch (error) {
    console.error("Error fetching official RSS news:", error);
    res.status(500).json({ error: "Unable to sync official RSS feeds right now." });
  }
});

// Lookup a single auto-updated official RSS story by its SEO slug
app.get("/api/news/rss/:slug", async (req, res) => {
  try {
    const item = await findOfficialNewsBySlug(req.params.slug);
    if (!item) {
      res.status(404).json({ error: "Official news article not found." });
      return;
    }
    const payload = await getOfficialAiNews(false);
    const related = payload.items
      .filter((other) => other.slug !== item.slug)
      .slice(0, 3);
    res.setHeader("Cache-Control", "public, max-age=300");
    res.json({ item, related });
  } catch (error) {
    console.error("Error resolving official RSS article:", error);
    res.status(500).json({ error: "Unable to load official article right now." });
  }
});

// Official Education Search API (ERIC U.S. Dept. of Ed, Cornell arXiv, Crossref DOI, DOAJ, Open Library, Wikipedia + Google Official .edu/.gov links)
const ALLOWED_EDU_SOURCES = new Set<string>([
  "all",
  "eric",
  "arxiv",
  "crossref",
  "doaj",
  "openlibrary",
  "wikipedia",
]);

app.get("/api/education-search", async (req, res) => {
  try {
    const query = sanitizeEducationQuery(req.query.q);
    const rawSource = typeof req.query.source === "string" ? req.query.source.toLowerCase() : "all";
    const sourceFilter = (
      ALLOWED_EDU_SOURCES.has(rawSource) ? rawSource : "all"
    ) as OfficialEducationSourceId | "all";

    if (!query) {
      res.status(400).json({ error: "Please enter an educational topic to search." });
      return;
    }

    const payload = await searchOfficialEducationSources(query, {
      sourceFilter,
      maxResults: 18,
    });

    sendCompressed(
      req,
      res,
      JSON.stringify(payload),
      "application/json; charset=utf-8",
      "public, max-age=300, s-maxage=900, stale-while-revalidate=3600"
    );
  } catch (error) {
    console.error("Error running official education search:", error);
    res.status(500).json({ error: "Unable to query official educational sources right now." });
  }
});

// Technical SEO: Dynamic XML sitemap covering all canonical SEO slugs, 10 industries, editorial & live RSS news
app.get("/sitemap.xml", async (req, res) => {
  const baseUrl = getBaseUrl(req);
  await sendMemoizedCompressed(
    req,
    res,
    `sitemap:${baseUrl}`,
    30 * 60 * 1000,
    "application/xml; charset=utf-8",
    "public, max-age=1800, s-maxage=3600, stale-while-revalidate=86400",
    async () => {
      const lastMod = new Date().toISOString().split("T")[0];

      const staticRoutes = [
        { path: "/", changefreq: "daily", priority: "1.0" },
        { path: "/education-search", changefreq: "daily", priority: "0.95" },
        { path: "/ai-tools", changefreq: "daily", priority: "0.95" },
        { path: "/ai-news", changefreq: "hourly", priority: "0.92" },
        { path: "/ai-industries", changefreq: "weekly", priority: "0.9" },
        { path: "/learn-ai", changefreq: "weekly", priority: "0.9" },
        { path: "/ai-prompts", changefreq: "weekly", priority: "0.85" },
        { path: "/ai-marketplace", changefreq: "weekly", priority: "0.85" },
        { path: "/ai-copilot", changefreq: "weekly", priority: "0.8" },
        { path: "/ai-community", changefreq: "weekly", priority: "0.75" },
        { path: "/ai-flashcards", changefreq: "weekly", priority: "0.75" },
        { path: "/product-blueprint", changefreq: "monthly", priority: "0.65" },
        { path: "/privacy-policy", changefreq: "yearly", priority: "0.4" },
        { path: "/terms-of-use", changefreq: "yearly", priority: "0.4" },
      ];

      const industryRoutes = INDUSTRIES.map((ind) => ({
        path: `/ai-industries/${ind.id}`,
        lastmod: lastMod,
        changefreq: "weekly",
        priority: "0.85",
      }));

      const editorialNewsRoutes = NEWS_ARTICLES.map((article) => ({
        path: `/ai-news/${article.slug}`,
        lastmod: article.datePublished,
        changefreq: "weekly",
        priority: "0.8",
      }));

      let rssNewsRoutes: Array<{ path: string; lastmod: string; changefreq: string; priority: string }> = [];
      try {
        const liveFeed = await getOfficialAiNews(false);
        rssNewsRoutes = liveFeed.items.slice(0, 40).map((item) => ({
          path: `/ai-news/${item.slug}`,
          lastmod: item.publishedAt.split("T")[0] || lastMod,
          changefreq: "daily",
          priority: "0.78",
        }));
      } catch {
        // Non-fatal: continue with static + editorial routes
      }

      const urls = [
        ...staticRoutes.map((r) => ({ ...r, lastmod: lastMod })),
        ...industryRoutes,
        ...editorialNewsRoutes,
        ...rssNewsRoutes,
      ]
        .map(
          (r) => `  <url>
    <loc>${escapeXml(`${baseUrl}${r.path}`)}</loc>
    <lastmod>${escapeXml(r.lastmod)}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
        )
        .join("\n");

      return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
    }
  );
});

// AI SEO (GEO): llms.txt concise context index
app.get("/llms.txt", (req, res) => {
  const baseUrl = getBaseUrl(req);
  const categoriesCount = new Set(EDUCATION_TOOLS.map((t) => t.category)).size;
  const countriesCount = new Set(
    EDUCATION_TOOLS.map((t) => t.origin).filter((o) => o && o !== "Global")
  ).size;
  const content = `# Himexa

> Himexa is Nepal's global AI ecosystem platform built in Kathmandu for learners, freelancers, creators, educators, and SMEs across Nepal, South Asia, and worldwide. It unites ${EDUCATION_TOOLS.length}+ unique AI tools & sovereign models from ${countriesCount}+ countries across ${WORLD_REGIONS.length} world regions and ${categoriesCount} categories, ${INDUSTRIES.length} industry playbooks, ${PROMPTS.length} ready-to-use prompt blueprints, bilingual (English/Nepali) AI courses with local eSewa/Khalti access, a digital asset marketplace, spaced-repetition flashcards, and a Gemini-powered AI copilot.

## Leadership & Location
- Location: Kathmandu, Bagmati Province, Nepal (serving Nepal, South Asia & Worldwide)
- Founders: Rabin Paudel (Founder & CEO), Dipak Paneru (Co-Founder & Growth Head)
- Local Payments Supported: eSewa, Khalti, Fonepay, Bank Transfer (NPR & USD)

## Core Platform Sections
- [Home](${baseUrl}/): Ecosystem overview, traction metrics, AI Copilot, and Nepal AI FAQs
- [Google & Official Education Search](${baseUrl}/education-search): Search any topic across official academic sources (U.S. Dept. of Education ERIC .gov, Cornell arXiv, Crossref DOI, DOAJ, Open Library textbooks, Wikimedia) plus Google Official (.edu/.gov) & Google Scholar filters with AI study overviews
- [Global AI Tools Directory](${baseUrl}/ai-tools): Searchable directory of ${EDUCATION_TOOLS.length}+ AI tools from ${countriesCount}+ countries filterable by world region, country, category, and age group
- [Official Auto-Updated AI News](${baseUrl}/ai-news): Live RSS-synced official AI lab updates, journalism tools, tutorials, policy briefs, and Nepali SME case studies (RSS Feed: ${baseUrl}/rss.xml)
- [Industry Playbooks](${baseUrl}/ai-industries): ${INDUSTRIES.length} sector-specific AI guides with use cases and tailored prompts
- [Learn AI](${baseUrl}/learn-ai): Bilingual Practical AI Bootcamp (NPR 1,999), Advanced Cohort (NPR 4,999), free global courses, AI glossary, and prompting guide
- [Prompt Library](${baseUrl}/ai-prompts): ${PROMPTS.length} copy-ready prompts organized across ${INDUSTRIES.length} industries
- [Marketplace](${baseUrl}/ai-marketplace): Creator packs, prompt vaults, developer kits, and automation scripts
- [AI Copilot](${baseUrl}/ai-copilot): Streaming Google Gemini & OpenAI assistant with real-time web search grounding
- [Spaced Repetition Flashcards](${baseUrl}/ai-flashcards): Interactive flashcards for prompt engineering and SME automation mastery
- [Community](${baseUrl}/ai-community): Weekly AI challenges and learner network
- [Product Blueprint & Technical Specs](${baseUrl}/product-blueprint): Strategic Concept Note, Phase 1 MVP Brief, and Software Requirements Specification

## Worldwide AI Coverage by Region (${countriesCount}+ Countries)
${WORLD_REGIONS.map((region) => {
  const countriesInRegion = Array.from(
    new Set(
      EDUCATION_TOOLS.map((t) => t.origin).filter((c): c is string => Boolean(c && COUNTRY_TO_REGION[c] === region))
    )
  ).sort();
  return `- [${region}](${baseUrl}/ai-tools?region=${encodeURIComponent(region)}): ${countriesInRegion.join(", ")}`;
}).join("\n")}

## Industry Guides
${INDUSTRIES.map((i) => `- [${i.name}](${baseUrl}/ai-industries/${i.id}): ${i.description}`).join("\n")}

## Latest AI News & Media Briefings (${NEWS_ARTICLES.length} Editorial Stories + Official RSS Wire)
${NEWS_ARTICLES.slice(0, 6).map((a) => `- [${a.title}](${baseUrl}/ai-news/${a.slug}) (${a.datePublished}): ${a.desc}`).join("\n")}

## Extended Machine-Readable Knowledge
- [Official RSS 2.0 Feed](${baseUrl}/rss.xml): Auto-updated official AI lab announcements and Himexa briefings
- [Full Knowledge Base](${baseUrl}/llms-full.txt): Complete industry use cases, sovereign worldwide AI models, FAQs, AI news archive, and directory category index
`;

  sendCompressed(
    req,
    res,
    content,
    "text/markdown; charset=utf-8",
    "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400"
  );
});

// AI SEO (GEO): llms-full.txt expanded knowledge document for deep AI grounding
app.get("/llms-full.txt", (req, res) => {
  const baseUrl = getBaseUrl(req);
  const topCategories = Array.from(
    EDUCATION_TOOLS.reduce((map, tool) => {
      map.set(tool.category, (map.get(tool.category) || 0) + 1);
      return map;
    }, new Map<string, number>())
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 35);

  const newsAiTools = EDUCATION_TOOLS.filter(
    (t) => t.category === "AI News, Journalism & Media Intelligence"
  );
  const frontierAiTools = EDUCATION_TOOLS.filter(
    (t) => t.category === "2026 Frontier Models, Agents & Creator AI"
  );

  const sovereignAiTools = EDUCATION_TOOLS.filter(
    (t) => t.category === "Global & Regional Sovereign AI Platforms"
  );
  const countriesCount = new Set(
    EDUCATION_TOOLS.map((t) => t.origin).filter((o) => o && o !== "Global")
  ).size;

  const content = `# Himexa – Complete AI Knowledge Base

URL: ${baseUrl}
Region: Kathmandu, Nepal & Global (${countriesCount}+ Countries across ${WORLD_REGIONS.length} World Regions)
Languages: English, Nepali (bilingual ecosystem)
Catalog Size: ${EDUCATION_TOOLS.length} unique AI tools | ${countriesCount}+ countries | ${INDUSTRIES.length} industries | ${PROMPTS.length} curated prompts | ${NEWS_ARTICLES.length} AI news articles

## Worldwide National & Sovereign AI Platforms (${sovereignAiTools.length} Models & Labs Across ${countriesCount}+ Countries)
${sovereignAiTools.map((t) => `- **${t.name}** (${t.origin || "Global"}): ${t.description}`).join("\n")}

## Industries & Use Cases
${INDUSTRIES.map(
  (ind) => `### ${ind.name} (${baseUrl}/ai-industries/${ind.id})
${ind.description}
Local Context: ${ind.localContext}
Use Cases:
${ind.useCases.map((u) => `- **${u.title}**: ${u.description}`).join("\n")}
FAQs:
${ind.faqs.map((f) => `- Q: ${f.question}\n  A: ${f.answer}`).join("\n")}`
).join("\n\n")}

## AI News, Journalism & Fact-Checking Tools (${newsAiTools.length} Tools)
${newsAiTools.map((t) => `- **${t.name}**${t.origin ? ` (${t.origin})` : ""}: ${t.description}`).join("\n")}

## 2026 Frontier Models, Agents & Creator AI (${frontierAiTools.length} Tools)
${frontierAiTools.map((t) => `- **${t.name}**${t.origin ? ` (${t.origin})` : ""}: ${t.description}`).join("\n")}

## Himexa Media & AI News Archive (${NEWS_ARTICLES.length} Articles)
${NEWS_ARTICLES.map((a) => `- [${a.title}](${baseUrl}/ai-news/${a.slug}) [${a.category} | ${a.datePublished}]: ${a.desc}`).join("\n")}

## Top AI Tool Categories (${EDUCATION_TOOLS.length} Total Unique Tools)
${topCategories.map(([cat, count]) => `- ${cat}: ${count} tools`).join("\n")}

## Flagship Courses & Pricing
- Himexa Practical AI Bootcamp (Bilingual EN/NP): NPR 1,999 via eSewa/Khalti
- Himexa Advanced Cohort / Specialized Tracks (8 Weeks): NPR 4,999
- Free Global Courses Curated: Google AI Essentials, Generative AI Learning Path, DeepLearning.AI AI for Everyone, ChatGPT Prompt Engineering for Developers
`;

  sendCompressed(
    req,
    res,
    content,
    "text/markdown; charset=utf-8",
    "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400"
  );
});

const GEMINI_HTTP_OPTIONS = {
  headers: { "User-Agent": "aistudio-build" },
};

// Set up AI clients
const getGeminiClient = (() => {
  let aiClient: GoogleGenAI | null = null;
  return () => {
    if (!aiClient) {
      if (!process.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY is not set.");
      }
      aiClient = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: GEMINI_HTTP_OPTIONS,
      });
    }
    return aiClient;
  };
})();

const getOpenAIClient = (() => {
  let openaiClient: OpenAI | null = null;
  return () => {
    if (!openaiClient) {
      if (!process.env.OPENAI_API_KEY) {
        throw new Error(
          "OpenAI API key is missing. Please add OPENAI_API_KEY to your environment variables to use ChatGPT."
        );
      }
      openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    }
    return openaiClient;
  };
})();

function startSseStream(res: express.Response) {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();
}

// Multi-layer Free-Tier Quota & Zero-Overrun Protection for public /api/ask traffic
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX_REQUESTS = 15; // Per-IP 10-min cap
const IP_DAILY_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours
const IP_DAILY_MAX_REQUESTS = 40; // Per-IP daily cap
const GLOBAL_RPM_LIMIT = 45;
const GLOBAL_DAILY_LIMIT = 1000;
const AI_RESPONSE_CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes for identical single-turn prompts
const MAX_AI_RESPONSE_CACHE = 100;

const ipRequestTimestamps = new Map<string, number[]>();
let globalMinuteTimestamps: number[] = [];
let globalDailyTimestamps: number[] = [];
const aiResponseCache = new Map<string, { text: string; chunks?: unknown[]; expiresAt: number }>();
// Skip retrying native Gemini googleSearch grounding for 30 min if free-tier grounding quota returns 429
let googleSearchQuotaBlockedUntil = 0;

function checkAiRateLimits(ip: string): { limited: boolean; reason?: string } {
  const now = Date.now();

  // 1. Global free-tier RPM ceiling
  const oneMinAgo = now - 60 * 1000;
  globalMinuteTimestamps = globalMinuteTimestamps.filter((ts) => ts > oneMinAgo);
  if (globalMinuteTimestamps.length >= GLOBAL_RPM_LIMIT) {
    return {
      limited: true,
      reason: "The shared AI assistant is busy right now. Please try again in a minute.",
    };
  }

  // 2. Global free-tier daily ceiling
  const oneDayAgo = now - IP_DAILY_WINDOW_MS;
  globalDailyTimestamps = globalDailyTimestamps.filter((ts) => ts > oneDayAgo);
  if (globalDailyTimestamps.length >= GLOBAL_DAILY_LIMIT) {
    return {
      limited: true,
      reason: "Today's free public AI quota has been reached. Browse our 1,080+ AI tools and guides free anytime, and check back tomorrow for live AI chat.",
    };
  }

  // 3. Per-IP burst (10 min) & daily (24h) limits
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const ipAllDay = (ipRequestTimestamps.get(ip) || []).filter((ts) => ts > oneDayAgo);
  const ipRecent = ipAllDay.filter((ts) => ts > windowStart);

  if (ipRecent.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipRequestTimestamps.set(ip, ipAllDay);
    return {
      limited: true,
      reason: "Too many AI requests from your connection. Please wait a few minutes and try again.",
    };
  }
  if (ipAllDay.length >= IP_DAILY_MAX_REQUESTS) {
    ipRequestTimestamps.set(ip, ipAllDay);
    return {
      limited: true,
      reason: "You have reached your free daily AI chat limit. Explore our directory and prompt library anytime.",
    };
  }

  ipAllDay.push(now);
  ipRequestTimestamps.set(ip, ipAllDay);
  globalMinuteTimestamps.push(now);
  globalDailyTimestamps.push(now);

  if (ipRequestTimestamps.size > 4000) {
    ipRequestTimestamps.clear();
  }
  return { limited: false };
}

function isSameOriginRequest(req: express.Request): boolean {
  const originHeader = req.headers.origin;
  if (!originHeader) return true; // Same-origin non-CORS or server-side curl
  try {
    const originUrl = new URL(originHeader);
    if (originUrl.protocol !== "http:" && originUrl.protocol !== "https:") {
      return false;
    }
    const allowedHosts = new Set<string>();
    const reqHost = getSafeRequestHost(req);
    if (reqHost) allowedHosts.add(reqHost.toLowerCase());
    if (process.env.APP_URL) {
      try {
        allowedHosts.add(new URL(process.env.APP_URL).host.toLowerCase());
      } catch {
        // ignore invalid env
      }
    }
    return allowedHosts.has(originUrl.host.toLowerCase());
  } catch {
    return false;
  }
}

function sanitizeContextField(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "Not specified";
  const cleaned = value
    .replace(/[\r\n\t]+/g, " ")
    .replace(/[^a-zA-Z0-9\s&.,\-/()]/g, "")
    .trim()
    .slice(0, maxLen);
  return cleaned || "Not specified";
}

app.post("/api/ask", async (req, res) => {
  try {
    if (!isSameOriginRequest(req)) {
      res.status(403).json({ error: "Cross-origin requests are not permitted." });
      return;
    }

    if (!req.is("application/json")) {
      res.status(415).json({ error: "Content-Type must be application/json." });
      return;
    }

    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      res.status(400).json({ error: "Invalid request payload." });
      return;
    }

    const clientIp =
      ((req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim()) ||
      req.ip ||
      "unknown";

    const {
      messages,
      message,
      provider = "gemini",
      industry,
      useCase,
    } = req.body;

    const validMessages = Array.isArray(messages)
      ? messages
          .filter(
            (m: any) =>
              m &&
              typeof m.content === "string" &&
              m.content.trim().length > 0 &&
              (m.role === "user" || m.role === "assistant")
          )
          .slice(-12)
          .map((m: any) => ({
            role: m.role as "user" | "assistant",
            content: m.content.trim().slice(0, 3000),
          }))
      : [];

    const fallbackText =
      typeof message === "string" ? message.trim().slice(0, 3000) : "";

    if (validMessages.length === 0 && !fallbackText) {
      res.status(400).json({ error: "Please provide a message to send." });
      return;
    }

    const safeIndustry = sanitizeContextField(industry, 80);
    const safeUseCase = sanitizeContextField(useCase, 100);

    // Serve identical single-turn prompts from zero-cost memory cache before touching rate quota or AI API
    const singleUserPrompt =
      validMessages.length === 1 && validMessages[0].role === "user"
        ? validMessages[0].content
        : validMessages.length === 0
          ? fallbackText
          : null;
    const responseCacheKey = singleUserPrompt
      ? `${provider}|${safeIndustry}|${safeUseCase}|${singleUserPrompt.toLowerCase()}`
      : null;

    if (responseCacheKey) {
      const cachedAnswer = aiResponseCache.get(responseCacheKey);
      if (cachedAnswer && cachedAnswer.expiresAt > Date.now()) {
        startSseStream(res);
        res.write(`data: ${JSON.stringify({ text: cachedAnswer.text })}\n\n`);
        if (cachedAnswer.chunks && cachedAnswer.chunks.length > 0) {
          res.write(`data: ${JSON.stringify({ chunks: cachedAnswer.chunks })}\n\n`);
        }
        res.write("data: [DONE]\n\n");
        res.end();
        return;
      }
    }

    const rateCheck = checkAiRateLimits(clientIp);
    if (rateCheck.limited) {
      res.status(429).json({
        error: rateCheck.reason || "Too many requests. Please wait a few minutes and try again.",
      });
      return;
    }

    const latestUserText =
      (validMessages.length > 0
        ? [...validMessages].reverse().find((m) => m.role === "user")?.content
        : fallbackText) || fallbackText;

    // Fetch live verified official educational sources for the user's query (cached 15m in memory)
    const officialSearch = latestUserText
      ? await searchOfficialEducationSources(latestUserText, { maxResults: 8 }).catch(() => null)
      : null;

    const officialResults = officialSearch?.results || [];
    const googleEduLinks = buildGoogleOfficialEducationLinks(latestUserText);

    const officialContextBlock =
      officialResults.length > 0
        ? `\n\nVerified Official Educational & Academic Data Sources retrieved for this query:\n${officialResults
            .slice(0, 6)
            .map(
              (r, i) =>
                `[${i + 1}] ${r.title} (${r.sourceName}${r.publishedYear ? `, ${r.publishedYear}` : ""}) — ${r.snippet} [URL: ${r.url}]`
            )
            .join("\n")}`
        : "";

    const officialChunks: Array<{
      web: { uri: string; title: string; source?: string; badge?: string; year?: string };
    }> = [
      ...officialResults.slice(0, 6).map((r) => ({
        web: {
          uri: r.url,
          title: r.title,
          source: r.sourceName,
          badge: r.authorityBadge,
          year: r.publishedYear,
        },
      })),
      ...googleEduLinks.slice(0, 2).map((link) => ({
        web: {
          uri: link.url,
          title: `${link.label}: ${latestUserText.slice(0, 48)}`,
          source: link.label,
          badge: link.badge,
        },
      })),
    ];

    const systemPrompt = `You are Himexa's Official Education Search & Learning AI Copilot.
Current context (if applicable):
- Industry: ${safeIndustry}
- Focus Area: ${safeUseCase}

Core Rules:
1. Education-First Perspective: Whatever topic the user searches or asks about, always frame your explanation for learning and education — explain core principles clearly, highlight curriculum/study takeaways, and show how students, educators, or lifelong learners can apply it.
2. Official Data Sources Only: Ground your answer in authoritative, official educational and academic sources (government education databases like U.S. Dept. of Education ERIC, universities like MIT/Cornell arXiv, peer-reviewed DOI journals via Crossref/DOAJ, open textbooks, UNESCO, and Wikimedia). Cite the retrieved official sources naturally by name (e.g., "According to ERIC (U.S. Dept. of Education)..." or "Cornell arXiv research shows..."). Never invent fake URLs or unofficial claims.
3. Formatting: Keep responses clear, well-structured, and scannable (typically 180-400 words unless the user asks for an in-depth lesson), using markdown headings, bullet points, and bold key terms.${officialContextBlock}`;

    let accumulatedText = "";
    let latestChunks: unknown[] | undefined =
      officialChunks.length > 0 ? officialChunks : undefined;

    if (provider === "openai" && process.env.OPENAI_API_KEY) {
      const openai = getOpenAIClient();

      const openaiMessages = [
        { role: "system" as const, content: systemPrompt },
        ...(validMessages.length > 0
          ? validMessages
          : [{ role: "user" as const, content: fallbackText }]),
      ];

      const stream = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: openaiMessages,
        max_tokens: 1024,
        stream: true,
      });

      startSseStream(res);

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || "";
        if (content) {
          accumulatedText += content;
          res.write(`data: ${JSON.stringify({ text: content })}\n\n`);
        }
      }

      if (officialChunks.length > 0) {
        res.write(`data: ${JSON.stringify({ chunks: officialChunks })}\n\n`);
      }
    } else {
      // Default to server-side Gemini with hybrid Google Search Grounding + Official Education Sources
      const ai = getGeminiClient();

      const geminiContents: Array<{ role: string; parts: Array<{ text: string }> }> = [];
      if (validMessages.length > 0) {
        const rawHistory = validMessages.map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        }));

        for (const msg of rawHistory) {
          if (geminiContents.length === 0) {
            if (msg.role === "user") geminiContents.push(msg);
          } else if (geminiContents[geminiContents.length - 1].role === msg.role) {
            geminiContents[geminiContents.length - 1].parts[0].text +=
              "\n\n" + msg.parts[0].text;
          } else {
            geminiContents.push(msg);
          }
        }
      }

      if (geminiContents.length === 0) {
        geminiContents.push({
          role: "user",
          parts: [{ text: fallbackText || validMessages[validMessages.length - 1]?.content }],
        });
      }

      let responseStream;
      const canTryGoogleGrounding = Date.now() > googleSearchQuotaBlockedUntil;

      if (canTryGoogleGrounding) {
        try {
          responseStream = await ai.models.generateContentStream({
            model: "gemini-4-hydrogen",
            contents: geminiContents,
            config: {
              systemInstruction: systemPrompt,
              tools: [{ googleSearch: {} }],
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            },
          });
        } catch (groundingErr: any) {
          const gStatus = groundingErr?.status;
          const gMsg = String(groundingErr?.message || groundingErr || "");
          if (gStatus === 429 || gMsg.includes("429") || gMsg.includes("RESOURCE_EXHAUSTED")) {
            googleSearchQuotaBlockedUntil = Date.now() + 30 * 60 * 1000;
          }
          // Fall through cleanly to gemini-4-hydrogen grounded on our live official education APIs
          responseStream = undefined;
        }
      }

      if (!responseStream) {
        try {
          responseStream = await ai.models.generateContentStream({
            model: "gemini-4-hydrogen",
            contents: geminiContents,
            config: {
              systemInstruction: systemPrompt,
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            },
          });
        } catch (primaryErr: any) {
          const primaryStatus = primaryErr?.status;
          const primaryMsg = String(primaryErr?.message || primaryErr || "");
          const isTransientQuotaOrDemand =
            primaryStatus === 429 ||
            primaryStatus === 503 ||
            primaryMsg.includes("429") ||
            primaryMsg.includes("503") ||
            primaryMsg.includes("RESOURCE_EXHAUSTED") ||
            primaryMsg.includes("UNAVAILABLE");

          if (!isTransientQuotaOrDemand) {
            throw primaryErr;
          }

          responseStream = await ai.models.generateContentStream({
            model: "gemini-3.5-flash-lite",
            contents: geminiContents,
            config: {
              systemInstruction: systemPrompt,
            },
          });
        }
      }

      startSseStream(res);

      let emittedGoogleChunks = false;

      for await (const chunk of responseStream) {
        const c = chunk as any;
        let textChunk = "";
        try {
          if (c.candidates && c.candidates.length > 0) {
            const candidate = c.candidates[0];
            if (candidate.content && candidate.content.parts) {
              for (const part of candidate.content.parts) {
                if (part.text) {
                  textChunk += part.text;
                }
              }
            }
          }
          if (!textChunk && typeof c.text === "string") {
            textChunk = c.text;
          } else if (!textChunk && typeof c.text === "function") {
            textChunk = c.text();
          }
        } catch {
          // Ignore chunk parsing edge cases
        }

        if (textChunk) {
          accumulatedText += textChunk;
          res.write(`data: ${JSON.stringify({ text: textChunk })}\n\n`);
        }
        if (c.candidates?.[0]?.groundingMetadata?.groundingChunks) {
          const googleGroundingChunks = c.candidates[0].groundingMetadata.groundingChunks;
          latestChunks = [...googleGroundingChunks, ...officialChunks];
          emittedGoogleChunks = true;
          res.write(
            `data: ${JSON.stringify({
              chunks: latestChunks,
            })}\n\n`
          );
        }
      }

      if (!emittedGoogleChunks && officialChunks.length > 0) {
        latestChunks = officialChunks;
        res.write(`data: ${JSON.stringify({ chunks: officialChunks })}\n\n`);
      }
    }

    if (responseCacheKey && accumulatedText.length > 20) {
      if (aiResponseCache.size >= MAX_AI_RESPONSE_CACHE) {
        const oldestKey = aiResponseCache.keys().next().value;
        if (oldestKey) aiResponseCache.delete(oldestKey);
      }
      aiResponseCache.set(responseCacheKey, {
        text: accumulatedText,
        chunks: latestChunks,
        expiresAt: Date.now() + AI_RESPONSE_CACHE_TTL_MS,
      });
    }

    res.write("data: [DONE]\n\n");
    res.end();
  } catch (error: any) {
    const errorStr = String(error);
    const errorMsg = error?.message || "";

    let errorMessage = "Failed to generate content. Please try again.";

    const isRateLimit =
      error?.status === 429 ||
      Math.floor(error?.status) === 429 ||
      errorStr.includes("429") ||
      errorMsg.includes("Quota exceeded") ||
      errorMsg.includes("RESOURCE_EXHAUSTED") ||
      errorMsg.includes("Too Many Requests");
    const isUnavailable =
      error?.status === 503 ||
      Math.floor(error?.status) === 503 ||
      errorStr.includes("503") ||
      errorMsg.includes("UNAVAILABLE") ||
      errorMsg.includes("high demand");

    if (isRateLimit) {
      errorMessage =
        "The shared AI service is currently busy. Please wait a moment and try again.";
    } else if (isUnavailable) {
      errorMessage =
        "The AI model is currently experiencing high demand. Please try again in a few moments.";
    } else {
      console.error("Error generating content:", error);
    }

    if (!res.headersSent) {
      const statusCode = isRateLimit ? 429 : isUnavailable ? 503 : 500;
      res.status(statusCode).json({ error: errorMessage });
    } else {
      res.write(`data: ${JSON.stringify({ error: errorMessage })}\n\n`);
      res.end();
    }
  }
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

interface ServerRouteSeo {
  title: string;
  description: string;
  keywords: string;
  canonicalPath: string;
  type: "website" | "article";
  noindex?: boolean;
  extraSchema?: Array<Record<string, unknown>>;
}

function buildServerBaseGraph(baseUrl: string) {
  return [
    {
      "@type": ["EducationalOrganization", "LocalBusiness"],
      "@id": `${baseUrl}/#organization`,
      name: "Himexa",
      alternateName: "Himexa AI Ecosystem",
      url: baseUrl,
      logo: `${baseUrl}/favicon.svg`,
      image: `${baseUrl}/og-image.jpg`,
      description:
        "Nepal's AI ecosystem platform offering structured bilingual AI courses, 1,080+ AI tools from 65+ countries, 10 industry playbooks, a prompt library, digital creator marketplace, and a Gemini-powered AI copilot.",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Kathmandu",
        addressRegion: "Bagmati Province",
        addressCountry: "NP",
      },
      areaServed: ["Nepal", "Kathmandu", "Pokhara", "Lalitpur", "Bhaktapur", "South Asia", "Worldwide"],
      currenciesAccepted: "NPR, USD",
      paymentAccepted: "eSewa, Khalti, Fonepay, Bank Transfer",
      availableLanguage: ["English", "Nepali"],
    },
    {
      "@type": "WebSite",
      "@id": `${baseUrl}/#website`,
      url: baseUrl,
      name: "Himexa",
      publisher: { "@id": `${baseUrl}/#organization` },
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${baseUrl}/ai-tools?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
  ];
}

function resolveRouteSeo(pathname: string, baseUrl: string): ServerRouteSeo {
  const cleanPath = pathname.length > 1 ? pathname.replace(/\/+$/, "") : "/";
  const toolCount = EDUCATION_TOOLS.length;
  const countriesCount = new Set(
    EDUCATION_TOOLS.map((t) => t.origin).filter((o) => o && o !== "Global")
  ).size;

  if (cleanPath === "/dashboard" || cleanPath === "/login") {
    return {
      title: cleanPath === "/login" ? "Sign In | Himexa" : "My Dashboard | Himexa",
      description: "Access your saved Himexa AI tools, enrolled courses, and personal workspace.",
      keywords: "Himexa account, Himexa login",
      canonicalPath: cleanPath,
      type: "website",
      noindex: true,
    };
  }

  if (cleanPath === "/ai-tools") {
    return {
      title: `Global AI Tools Directory (${toolCount}+ Tools) | Himexa`,
      description: `Browse ${toolCount}+ AI tools and sovereign models from ${countriesCount}+ countries across ${WORLD_REGIONS.length} world regions, filterable by country, category, and age group.`,
      keywords:
        "AI tools directory, global AI tools, AI tools Nepal, sovereign AI models, free AI tools, AI tools by country, Himexa Tools",
      canonicalPath: "/ai-tools",
      type: "website",
      extraSchema: [
        {
          "@type": "CollectionPage",
          name: `Himexa Global AI Tools Directory (${toolCount}+ Tools)`,
          url: `${baseUrl}/ai-tools`,
          description: `Curated worldwide directory of ${toolCount}+ AI tools and platforms from ${countriesCount}+ countries.`,
        },
      ],
    };
  }

  if (cleanPath === "/ai-industries") {
    return {
      title: "10 Industry AI Playbooks & Use Cases | Himexa",
      description:
        "Discover practical AI workflows, tools, and localized implementation playbooks across 10 core industries in Nepal and South Asia.",
      keywords: "AI industry playbooks, AI for SMEs Nepal, AI use cases by industry, Himexa Industries",
      canonicalPath: "/ai-industries",
      type: "website",
    };
  }

  if (cleanPath.startsWith("/ai-industries/")) {
    const id = cleanPath.slice("/ai-industries/".length);
    const industry = INDUSTRIES.find((i) => i.id === id);
    if (industry) {
      return {
        title: `AI for ${industry.name} – Playbook & Tools | Himexa`,
        description: `${industry.description} Explore curated use cases, prompts, and local guidance for ${industry.name} on Himexa.`,
        keywords: `AI for ${industry.name}, ${industry.name} AI tools Nepal, ${industry.name} prompts, Himexa`,
        canonicalPath: `/ai-industries/${industry.id}`,
        type: "website",
        extraSchema: [
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: `${baseUrl}/` },
              { "@type": "ListItem", position: 2, name: "Industries", item: `${baseUrl}/ai-industries` },
              {
                "@type": "ListItem",
                position: 3,
                name: industry.name,
                item: `${baseUrl}/ai-industries/${industry.id}`,
              },
            ],
          },
          ...(industry.faqs?.length
            ? [
                {
                  "@type": "FAQPage",
                  mainEntity: industry.faqs.map((faq) => ({
                    "@type": "Question",
                    name: faq.question,
                    acceptedAnswer: { "@type": "Answer", text: faq.answer },
                  })),
                },
              ]
            : []),
        ],
      };
    }
  }

  if (cleanPath === "/learn-ai") {
    return {
      title: "Learn AI in Nepal – Bilingual Courses & Bootcamps | Himexa",
      description:
        "Master generative AI, prompt engineering, and freelancing with Himexa's bilingual Nepali/English AI courses, free global certifications, and eSewa/Khalti checkout.",
      keywords:
        "learn AI Nepal, AI courses Kathmandu, bilingual AI bootcamp, prompt engineering course Nepal, eSewa Khalti AI courses",
      canonicalPath: "/learn-ai",
      type: "website",
    };
  }

  if (cleanPath === "/education-search") {
    return {
      title: "Google & Official Education Search Engine | Himexa",
      description:
        "Search any topic through official educational and academic data sources — U.S. Dept. of Education (ERIC), Cornell arXiv, Crossref peer-reviewed DOI journals, DOAJ, Open Library textbooks, Wikimedia, Google Official (.edu/.gov), and Google Scholar with live AI study summaries.",
      keywords:
        "official education search, Google education search, Google Scholar, ERIC U.S. Department of Education, arXiv research, peer-reviewed academic search, Himexa",
      canonicalPath: "/education-search",
      type: "website",
    };
  }

  if (cleanPath === "/privacy-policy") {
    return {
      title: "Privacy Policy | Himexa Open-Source AI Platform",
      description:
        "Learn how Himexa protects visitor privacy with zero ad tracking, optional Firebase Google Sign-In, local browser bookmarks, and official educational sources.",
      keywords: "Himexa privacy policy, open source AI privacy, no tracking",
      canonicalPath: "/privacy-policy",
      type: "website",
    };
  }

  if (cleanPath === "/terms-of-use") {
    return {
      title: "Terms of Use & Open-Source License | Himexa",
      description:
        "Public Terms of Use, educational disclaimer, official source attribution, and Apache 2.0 open-source license terms for Himexa.",
      keywords: "Himexa terms of use, Apache 2.0 open source AI",
      canonicalPath: "/terms-of-use",
      type: "website",
    };
  }

  if (cleanPath === "/ai-prompts") {
    return {
      title: `Prompt Library (${PROMPTS.length} Ready-to-Use Prompts) | Himexa`,
      description: `Copy ${PROMPTS.length} field-tested AI prompts across ${INDUSTRIES.length} industries for writing, coding, marketing, education, and business automation.`,
      keywords: "AI prompt library, ChatGPT prompts, Gemini prompts, business prompts Nepal, Himexa Prompts",
      canonicalPath: "/ai-prompts",
      type: "website",
    };
  }

  if (cleanPath === "/ai-marketplace") {
    return {
      title: "AI Templates & Creator Marketplace | Himexa",
      description:
        "Explore ready-made AI prompt vaults, Notion systems, developer starter kits, and SME automation packs built for creators and teams in Nepal.",
      keywords: "AI marketplace Nepal, prompt packs, AI templates, SME automation kits, Himexa Marketplace",
      canonicalPath: "/ai-marketplace",
      type: "website",
    };
  }

  if (cleanPath === "/ai-news") {
    return {
      title: "Himexa AI News — Official Auto-Updated RSS & Briefings",
      description:
        "Read live auto-updated official AI lab announcements via RSS alongside Nepal AI briefings, journalism tools, and SME case studies on Himexa.",
      keywords: "official AI news RSS, AI news Nepal, AI media briefings, journalism AI tools, generative AI updates, Himexa AI News",
      canonicalPath: "/ai-news",
      type: "website",
    };
  }

  if (cleanPath.startsWith("/ai-news/")) {
    const slug = cleanPath.slice("/ai-news/".length).toLowerCase();
    const article = NEWS_ARTICLES.find((a) => a.slug === slug);
    if (article) {
      return {
        title: `${article.title} | Himexa AI News`,
        description: article.desc,
        keywords: `${article.category}, AI news, ${article.title}, Himexa AI News`,
        canonicalPath: `/ai-news/${article.slug}`,
        type: "article",
        extraSchema: [
          {
            "@type": "NewsArticle",
            headline: article.title,
            description: article.desc,
            datePublished: article.datePublished,
            dateModified: article.datePublished,
            image: [`${baseUrl}/og-image.jpg`],
            author: { "@type": "Person", name: article.author },
            publisher: { "@id": `${baseUrl}/#organization` },
            mainEntityOfPage: `${baseUrl}/ai-news/${article.slug}`,
          },
        ],
      };
    }

    const cachedRss = getCachedOfficialAiNewsSync();
    const rssItem = cachedRss?.items.find((item) => item.slug === slug);
    if (rssItem) {
      return {
        title: `${rssItem.title} | ${rssItem.sourceName} via Himexa AI News`,
        description: rssItem.summary,
        keywords: `${rssItem.sourceName}, ${rssItem.category}, official AI news, ${rssItem.title}, Himexa AI News`,
        canonicalPath: `/ai-news/${rssItem.slug}`,
        type: "article",
        extraSchema: [
          {
            "@type": "NewsArticle",
            headline: rssItem.title,
            description: rssItem.summary,
            datePublished: rssItem.publishedAt,
            dateModified: rssItem.publishedAt,
            image: [`${baseUrl}/og-image.jpg`],
            author: { "@type": "Organization", name: rssItem.sourceName },
            publisher: { "@id": `${baseUrl}/#organization` },
            mainEntityOfPage: `${baseUrl}/ai-news/${rssItem.slug}`,
            isBasedOn: rssItem.link,
          },
        ],
      };
    }
  }

  if (cleanPath === "/ai-copilot") {
    return {
      title: "Himexa AI Copilot – Live Gemini AI Assistant",
      description:
        "Chat with Himexa's Gemini-powered AI copilot with live Google Search grounding for research, prompt crafting, coding, and workflow advice.",
      keywords: "Himexa AI Copilot, Gemini AI chat, free AI assistant Nepal, AI workflow advisor",
      canonicalPath: "/ai-copilot",
      type: "website",
    };
  }

  if (cleanPath === "/ai-flashcards") {
    return {
      title: "AI Spaced Repetition Flashcards (SRS) | Himexa",
      description:
        "Build lasting mastery in prompt engineering, LLM architecture, and AI automation with Himexa's interactive spaced repetition flashcard trainer.",
      keywords: "AI flashcards, spaced repetition AI learning, prompt engineering study, Himexa SRS",
      canonicalPath: "/ai-flashcards",
      type: "website",
    };
  }

  if (cleanPath === "/ai-community") {
    return {
      title: "Nepal AI Community & Weekly Build Challenges | Himexa",
      description:
        "Join learners, builders, and freelancers across Kathmandu, Pokhara, and Nepal in weekly AI challenges, showcases, and peer discussions.",
      keywords: "Nepal AI community, Kathmandu AI builders, AI freelancing Nepal, Himexa Community",
      canonicalPath: "/ai-community",
      type: "website",
    };
  }

  if (cleanPath === "/product-blueprint") {
    return {
      title: "Himexa Product Blueprint, Phase 1 MVP & Technical SRS",
      description:
        "Review Himexa's Strategic Concept Note, Phase 1 MVP Investment & Operational Brief, and complete Software Requirements Specification.",
      keywords: "Himexa PRD, Himexa MVP brief, Himexa SRS, Nepal AI startup blueprint",
      canonicalPath: "/product-blueprint",
      type: "website",
    };
  }

  return {
    title: "Himexa – Nepal's AI Ecosystem & Global Tools Hub",
    description: `Explore ${toolCount}+ AI tools from ${countriesCount}+ countries, 10 industry guides, bilingual AI courses, prompt templates, and a live Gemini AI copilot on Himexa.`,
    keywords:
      "Himexa, AI tools directory, AI tools Nepal, global AI models, learn AI Nepal, Kathmandu AI platform, prompt library, AI courses eSewa Khalti, Gemini AI copilot",
    canonicalPath: "/",
    type: "website",
    extraSchema: [
      {
        "@type": "WebApplication",
        name: "Himexa",
        url: baseUrl,
        applicationCategory: "EducationalApplication",
        operatingSystem: "All",
        description: `Explore ${toolCount}+ AI tools from ${countriesCount}+ countries, 10 industry playbooks, bilingual AI bootcamps, prompt templates, and a Gemini AI copilot.`,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "NPR",
        },
      },
    ],
  };
}

async function injectSeoIntoHtml(template: string, req: express.Request): Promise<string> {
  if (req.path.startsWith("/ai-news/") && !getCachedOfficialAiNewsSync()) {
    try {
      await getOfficialAiNews(false);
    } catch {
      // Non-fatal fallback
    }
  }
  const baseUrl = getBaseUrl(req);
  const seo = resolveRouteSeo(req.path, baseUrl);
  const canonicalUrl = `${baseUrl}${seo.canonicalPath}`;
  const imageUrl = `${baseUrl}/og-image.jpg`;
  const robotsContent = seo.noindex
    ? "noindex, nofollow"
    : "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1";

  const graph = [...buildServerBaseGraph(baseUrl), ...(seo.extraSchema || [])];

  const seoHeadBlock = [
    "<!-- SSR_SEO_HEAD_START -->",
    `    <title>${escapeHtml(seo.title)}</title>`,
    `    <meta name="description" content="${escapeHtml(seo.description)}" />`,
    `    <meta name="keywords" content="${escapeHtml(seo.keywords)}" />`,
    `    <meta name="robots" content="${robotsContent}" />`,
    `    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    `    <link rel="alternate" hreflang="en-NP" href="${escapeHtml(canonicalUrl)}" />`,
    `    <link rel="alternate" hreflang="en" href="${escapeHtml(canonicalUrl)}" />`,
    `    <link rel="alternate" hreflang="x-default" href="${escapeHtml(canonicalUrl)}" />`,
    `    <meta property="og:type" content="${seo.type}" />`,
    `    <meta property="og:site_name" content="Himexa" />`,
    `    <meta property="og:locale" content="en_NP" />`,
    `    <meta property="og:locale:alternate" content="en_US" />`,
    `    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    `    <meta property="og:title" content="${escapeHtml(seo.title)}" />`,
    `    <meta property="og:description" content="${escapeHtml(seo.description)}" />`,
    `    <meta property="og:image" content="${escapeHtml(imageUrl)}" />`,
    `    <meta property="og:image:type" content="image/jpeg" />`,
    `    <meta property="og:image:width" content="1408" />`,
    `    <meta property="og:image:height" content="768" />`,
    `    <meta property="og:image:alt" content="${escapeHtml(seo.title)}" />`,
    `    <meta name="twitter:card" content="summary_large_image" />`,
    `    <meta name="twitter:url" content="${escapeHtml(canonicalUrl)}" />`,
    `    <meta name="twitter:title" content="${escapeHtml(seo.title)}" />`,
    `    <meta name="twitter:description" content="${escapeHtml(seo.description)}" />`,
    `    <meta name="twitter:image" content="${escapeHtml(imageUrl)}" />`,
    `    <script type="application/ld+json" id="himexa-ssr-jsonld">${safeJsonLd({
      "@context": "https://schema.org",
      "@graph": graph,
    })}</script>`,
    "    <!-- SSR_SEO_HEAD_END -->",
  ].join("\n");

  let result = template.replace(
    /<!-- SSR_SEO_HEAD_START -->[\s\S]*?<!-- SSR_SEO_HEAD_END -->/,
    seoHeadBlock
  );
  result = result.replace(
    /href="https:\/\/ais-pre-[^"]+\/sitemap\.xml"/,
    `href="${escapeHtml(`${baseUrl}/sitemap.xml`)}"`
  );
  result = result.replace(
    /href="https:\/\/ais-pre-[^"]+\/rss\.xml"/,
    `href="${escapeHtml(`${baseUrl}/rss.xml`)}"`
  );
  return result;
}

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "custom",
    });
    app.use(vite.middlewares);

    app.get("*", async (req, res, next) => {
      if (req.path.startsWith("/api/") || /\.[a-z0-9]{2,5}$/i.test(req.path)) {
        res.status(404).end();
        return;
      }
      try {
        const indexPath = path.join(process.cwd(), "index.html");
        const rawHtml = fs.readFileSync(indexPath, "utf-8");
        const seoHtml = await injectSeoIntoHtml(rawHtml, req);
        const transformed = await vite.transformIndexHtml(req.originalUrl, seoHtml);
        res.status(200).setHeader("Content-Type", "text/html; charset=utf-8").end(transformed);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), "dist");
    const distIndexPath = path.join(distPath, "index.html");
    const cachedTemplate = fs.readFileSync(distIndexPath, "utf-8");

    // Long-term immutable edge/browser caching for hashed JS/CSS bundles
    app.use(
      "/assets",
      express.static(path.join(distPath, "assets"), {
        maxAge: "1y",
        immutable: true,
        etag: true,
      })
    );

    // 24h edge/browser caching for static public images, favicon, manifest
    app.use(
      express.static(distPath, {
        index: false,
        maxAge: "1d",
        etag: true,
      })
    );

    app.get("*", async (req, res) => {
      if (req.path.startsWith("/api/") || /\.[a-z0-9]{2,5}$/i.test(req.path)) {
        res.status(404).end();
        return;
      }
      const html = await injectSeoIntoHtml(cachedTemplate, req);
      const cacheControl = NOINDEX_PATHS.has(req.path)
        ? "private, no-store"
        : "public, max-age=300, s-maxage=900, stale-while-revalidate=3600";
      sendCompressed(req, res, html, "text/html; charset=utf-8", cacheControl);
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
    startOfficialRssAutoUpdater();
  });
}

startServer();
