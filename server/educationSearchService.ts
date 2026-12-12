export type OfficialEducationSourceId =
  | "eric"
  | "arxiv"
  | "crossref"
  | "doaj"
  | "openlibrary"
  | "wikipedia";

export interface OfficialEducationResult {
  id: string;
  title: string;
  url: string;
  snippet: string;
  sourceId: OfficialEducationSourceId;
  sourceName: string;
  authorityBadge: string;
  domain: string;
  publishedYear?: string;
  authors?: string;
}

export interface GoogleOfficialSearchLink {
  label: string;
  description: string;
  url: string;
  badge: string;
}

export interface OfficialEducationSearchResponse {
  query: string;
  educationQuery: string;
  results: OfficialEducationResult[];
  googleLinks: GoogleOfficialSearchLink[];
  sourcesQueried: string[];
  fetchedAt: string;
  cached: boolean;
}

const REQUEST_TIMEOUT_MS = 4500;
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const MAX_CACHE_ENTRIES = 120;
const USER_AGENT = "HimexaOfficialEducationSearch/1.0 (https://himexa.ai; open-source-education)";

const searchCache = new Map<
  string,
  { data: OfficialEducationSearchResponse; expiresAt: number }
>();

export function sanitizeEducationQuery(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/[\r\n\t]+/g, " ")
    .replace(/[^\p{L}\p{N}\s\-.,+/#?&()'":]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 180);
}

function getSafeHttpUrl(raw?: string | null): string | null {
  if (!raw || typeof raw !== "string") return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

function getDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function stripHtmlAndDecode(text?: string | null): string {
  if (!text) return "";
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function truncateText(text: string, maxLen = 240): string {
  if (text.length <= maxLen) return text;
  const cut = text.slice(0, maxLen);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > 120 ? cut.slice(0, lastSpace) : cut).trim() + "…";
}

export function buildGoogleOfficialEducationLinks(
  query: string
): GoogleOfficialSearchLink[] {
  const clean = sanitizeEducationQuery(query);
  if (!clean) return [];

  const officialDomainsQuery = `${clean} education (site:.edu OR site:.gov OR site:unesco.org OR site:ocw.mit.edu OR site:openstax.org OR site:khanacademy.org OR site:arxiv.org OR site:eric.ed.gov)`;
  const googleScholarQuery = clean;
  const googleBooksQuery = `${clean} textbook OR course OR study guide`;
  const mitOcwQuery = `site:ocw.mit.edu ${clean}`;

  return [
    {
      label: "Google Official (.edu & .gov)",
      description:
        "Search Google filtered exclusively to universities (.edu), government agencies (.gov), UNESCO, MIT OCW, OpenStax, ERIC & arXiv.",
      url: `https://www.google.com/search?q=${encodeURIComponent(officialDomainsQuery)}`,
      badge: "Google Official Filter",
    },
    {
      label: "Google Scholar",
      description:
        "Peer-reviewed academic papers, theses, citations, and university publications.",
      url: `https://scholar.google.com/scholar?q=${encodeURIComponent(googleScholarQuery)}`,
      badge: "Peer-Reviewed",
    },
    {
      label: "Google Books (Textbooks)",
      description:
        "Academic textbooks, study guides, and reference volumes indexed by Google Books.",
      url: `https://www.google.com/search?tbm=bks&q=${encodeURIComponent(googleBooksQuery)}`,
      badge: "Textbooks",
    },
    {
      label: "MIT OpenCourseWare (Google)",
      description:
        "Free official MIT lecture notes, syllabi, assignments, and exams via Google Search.",
      url: `https://www.google.com/search?q=${encodeURIComponent(mitOcwQuery)}`,
      badge: "MIT .edu",
    },
  ];
}

async function fetchEricResults(
  query: string,
  limit = 4
): Promise<OfficialEducationResult[]> {
  const url = `https://api.ies.ed.gov/eric/?search=${encodeURIComponent(query)}&rows=${limit}&format=json`;
  const res = await fetch(url, {
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!res.ok) return [];
  const data = (await res.json()) as any;
  const docs = Array.isArray(data?.response?.docs) ? data.response.docs : [];

  const results: OfficialEducationResult[] = [];
  for (const doc of docs) {
    const id = typeof doc?.id === "string" ? doc.id.trim() : "";
    const title = stripHtmlAndDecode(doc?.title);
    if (!id || !title) continue;
    const itemUrl = `https://eric.ed.gov/?id=${encodeURIComponent(id)}`;
    const snippet = truncateText(
      stripHtmlAndDecode(doc?.description) ||
        "Official education research record indexed by the U.S. Department of Education (ERIC)."
    );
    const authors = Array.isArray(doc?.author)
      ? doc.author.slice(0, 3).join(", ")
      : undefined;
    const publishedYear = doc?.publicationdateyear
      ? String(doc.publicationdateyear)
      : undefined;

    results.push({
      id: `eric-${id}`,
      title,
      url: itemUrl,
      snippet,
      sourceId: "eric",
      sourceName: "ERIC · U.S. Dept. of Education",
      authorityBadge: "Official .gov",
      domain: "eric.ed.gov",
      publishedYear,
      authors,
    });
  }
  return results;
}

async function fetchArxivResults(
  query: string,
  limit = 4
): Promise<OfficialEducationResult[]> {
  const url = `https://export.arxiv.org/api/query?search_query=all:${encodeURIComponent(query)}&start=0&max_results=${limit}&sortBy=relevance&sortOrder=descending`;
  const res = await fetch(url, {
    headers: { "User-Agent": USER_AGENT, Accept: "application/atom+xml" },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!res.ok) return [];
  const xml = await res.text();
  const entries = xml.match(/<entry>[\s\S]*?<\/entry>/gi) || [];

  const results: OfficialEducationResult[] = [];
  for (const entry of entries) {
    const idRaw = entry.match(/<id>([\s\S]*?)<\/id>/i)?.[1]?.trim() || "";
    const safeUrl = getSafeHttpUrl(idRaw.replace(/^http:\/\//i, "https://"));
    const title = stripHtmlAndDecode(
      entry.match(/<title>([\s\S]*?)<\/title>/i)?.[1]
    );
    const summary = stripHtmlAndDecode(
      entry.match(/<summary>([\s\S]*?)<\/summary>/i)?.[1]
    );
    const published =
      entry.match(/<published>(\d{4})/i)?.[1] || undefined;
    const authorMatches = [
      ...entry.matchAll(/<author>\s*<name>([\s\S]*?)<\/name>/gi),
    ]
      .map((m) => stripHtmlAndDecode(m[1]))
      .filter(Boolean)
      .slice(0, 3);

    if (!safeUrl || !title) continue;
    results.push({
      id: `arxiv-${safeUrl.split("/").pop() || results.length}`,
      title,
      url: safeUrl,
      snippet: truncateText(
        summary || "Open-access academic preprint hosted by Cornell University arXiv."
      ),
      sourceId: "arxiv",
      sourceName: "arXiv · Cornell University",
      authorityBadge: "University Research",
      domain: "arxiv.org",
      publishedYear: published,
      authors: authorMatches.length > 0 ? authorMatches.join(", ") : undefined,
    });
  }
  return results;
}

async function fetchCrossrefResults(
  query: string,
  limit = 4
): Promise<OfficialEducationResult[]> {
  const url = `https://api.crossref.org/works?query=${encodeURIComponent(`${query} education`)}&rows=${limit}&select=DOI,title,publisher,URL,published,author`;
  const res = await fetch(url, {
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!res.ok) return [];
  const data = (await res.json()) as any;
  const items = Array.isArray(data?.message?.items) ? data.message.items : [];

  const results: OfficialEducationResult[] = [];
  for (const item of items) {
    const title = stripHtmlAndDecode(
      Array.isArray(item?.title) ? item.title[0] : item?.title
    );
    const doi = typeof item?.DOI === "string" ? item.DOI.trim() : "";
    const safeUrl =
      getSafeHttpUrl(item?.URL) ||
      (doi ? `https://doi.org/${encodeURIComponent(doi)}` : null);
    if (!title || !safeUrl) continue;

    const publisher = stripHtmlAndDecode(item?.publisher);
    const year = item?.published?.["date-parts"]?.[0]?.[0];
    const authors = Array.isArray(item?.author)
      ? item.author
          .slice(0, 3)
          .map((a: any) => [a?.given, a?.family].filter(Boolean).join(" "))
          .filter(Boolean)
          .join(", ")
      : undefined;

    results.push({
      id: `crossref-${doi || results.length}`,
      title,
      url: safeUrl,
      snippet: truncateText(
        publisher
          ? `Peer-reviewed academic publication from ${publisher}${doi ? ` (DOI: ${doi})` : ""}.`
          : `Peer-reviewed scholarly work registered in Crossref${doi ? ` (DOI: ${doi})` : ""}.`
      ),
      sourceId: "crossref",
      sourceName: publisher ? `Crossref · ${publisher}` : "Crossref DOI Registry",
      authorityBadge: "Peer-Reviewed DOI",
      domain: getDomain(safeUrl) || "doi.org",
      publishedYear: year ? String(year) : undefined,
      authors: authors || undefined,
    });
  }
  return results;
}

async function fetchDoajResults(
  query: string,
  limit = 4
): Promise<OfficialEducationResult[]> {
  const url = `https://doaj.org/api/search/articles/${encodeURIComponent(query)}?pageSize=${limit}`;
  const res = await fetch(url, {
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!res.ok) return [];
  const data = (await res.json()) as any;
  const items = Array.isArray(data?.results) ? data.results : [];

  const results: OfficialEducationResult[] = [];
  for (const item of items) {
    const bib = item?.bibjson;
    const title = stripHtmlAndDecode(bib?.title);
    const fulltextLink = Array.isArray(bib?.link)
      ? bib.link.find((l: any) => l?.type === "fulltext")?.url || bib.link[0]?.url
      : null;
    const safeUrl =
      getSafeHttpUrl(fulltextLink) ||
      (item?.id ? `https://doaj.org/article/${encodeURIComponent(item.id)}` : null);
    if (!title || !safeUrl) continue;

    const journalTitle = stripHtmlAndDecode(bib?.journal?.title);
    const abstract = stripHtmlAndDecode(bib?.abstract);
    const authors = Array.isArray(bib?.author)
      ? bib.author
          .slice(0, 3)
          .map((a: any) => a?.name)
          .filter(Boolean)
          .join(", ")
      : undefined;

    results.push({
      id: `doaj-${item?.id || results.length}`,
      title,
      url: safeUrl,
      snippet: truncateText(
        abstract ||
          (journalTitle
            ? `Open-access peer-reviewed article published in ${journalTitle}.`
            : "Open-access peer-reviewed journal article indexed in DOAJ.")
      ),
      sourceId: "doaj",
      sourceName: journalTitle ? `DOAJ · ${journalTitle}` : "DOAJ Open Access Journals",
      authorityBadge: "Open Access Journal",
      domain: getDomain(safeUrl) || "doaj.org",
      publishedYear: bib?.year ? String(bib.year) : undefined,
      authors: authors || undefined,
    });
  }
  return results;
}

async function fetchOpenLibraryResults(
  query: string,
  limit = 3
): Promise<OfficialEducationResult[]> {
  const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(`${query} education`)}&limit=${limit}&fields=key,title,author_name,first_publish_year,subject`;
  const res = await fetch(url, {
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!res.ok) return [];
  const data = (await res.json()) as any;
  const docs = Array.isArray(data?.docs) ? data.docs : [];

  const results: OfficialEducationResult[] = [];
  for (const doc of docs) {
    const title = stripHtmlAndDecode(doc?.title);
    const key = typeof doc?.key === "string" ? doc.key : "";
    if (!title || !key.startsWith("/")) continue;
    const safeUrl = `https://openlibrary.org${key}`;
    const subjects = Array.isArray(doc?.subject)
      ? doc.subject.slice(0, 4).join(", ")
      : "";
    const authors = Array.isArray(doc?.author_name)
      ? doc.author_name.slice(0, 3).join(", ")
      : undefined;

    results.push({
      id: `openlibrary-${key}`,
      title,
      url: safeUrl,
      snippet: truncateText(
        subjects
          ? `Open educational textbook / academic book covering: ${subjects}.`
          : "Open-access educational book cataloged by the Internet Archive Open Library."
      ),
      sourceId: "openlibrary",
      sourceName: "Open Library · Internet Archive",
      authorityBadge: "Open Textbook",
      domain: "openlibrary.org",
      publishedYear: doc?.first_publish_year
        ? String(doc.first_publish_year)
        : undefined,
      authors,
    });
  }
  return results;
}

async function fetchWikipediaResults(
  query: string,
  limit = 3
): Promise<OfficialEducationResult[]> {
  const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&srlimit=${limit}&format=json`;
  const res = await fetch(url, {
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!res.ok) return [];
  const data = (await res.json()) as any;
  const items = Array.isArray(data?.query?.search) ? data.query.search : [];

  const results: OfficialEducationResult[] = [];
  for (const item of items) {
    const title = stripHtmlAndDecode(item?.title);
    if (!title) continue;
    const safeUrl = `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/\s+/g, "_"))}`;
    const snippet = truncateText(
      stripHtmlAndDecode(item?.snippet) ||
        "Open educational encyclopedia reference maintained by Wikimedia Foundation."
    );

    results.push({
      id: `wiki-${item?.pageid || results.length}`,
      title,
      url: safeUrl,
      snippet,
      sourceId: "wikipedia",
      sourceName: "Wikipedia · Wikimedia Foundation",
      authorityBadge: "Reference Encyclopedia",
      domain: "en.wikipedia.org",
    });
  }
  return results;
}

function interleaveBySource(
  buckets: OfficialEducationResult[][],
  maxTotal: number
): OfficialEducationResult[] {
  const merged: OfficialEducationResult[] = [];
  const seenUrls = new Set<string>();
  const maxLen = Math.max(0, ...buckets.map((b) => b.length));

  for (let i = 0; i < maxLen && merged.length < maxTotal; i++) {
    for (const bucket of buckets) {
      if (merged.length >= maxTotal) break;
      const item = bucket[i];
      if (!item || seenUrls.has(item.url)) continue;
      seenUrls.add(item.url);
      merged.push(item);
    }
  }
  return merged;
}

export async function searchOfficialEducationSources(
  rawQuery: string,
  options?: {
    sourceFilter?: OfficialEducationSourceId | "all";
    maxResults?: number;
  }
): Promise<OfficialEducationSearchResponse> {
  const query = sanitizeEducationQuery(rawQuery);
  const sourceFilter = options?.sourceFilter || "all";
  const maxResults = Math.min(24, Math.max(4, options?.maxResults || 16));
  const educationQuery = query.toLowerCase().includes("education")
    ? query
    : `${query} education`;

  if (!query) {
    return {
      query: "",
      educationQuery: "",
      results: [],
      googleLinks: [],
      sourcesQueried: [],
      fetchedAt: new Date().toISOString(),
      cached: false,
    };
  }

  const cacheKey = `${sourceFilter}|${maxResults}|${query.toLowerCase()}`;
  const hit = searchCache.get(cacheKey);
  if (hit && hit.expiresAt > Date.now()) {
    return { ...hit.data, cached: true };
  }

  const fetchers: Array<{
    id: OfficialEducationSourceId;
    label: string;
    run: () => Promise<OfficialEducationResult[]>;
  }> = [
    {
      id: "eric",
      label: "ERIC (U.S. Dept. of Education)",
      run: () => fetchEricResults(query, sourceFilter === "eric" ? 10 : 4),
    },
    {
      id: "wikipedia",
      label: "Wikipedia (Wikimedia)",
      run: () =>
        fetchWikipediaResults(query, sourceFilter === "wikipedia" ? 8 : 3),
    },
    {
      id: "arxiv",
      label: "arXiv (Cornell University)",
      run: () => fetchArxivResults(query, sourceFilter === "arxiv" ? 10 : 4),
    },
    {
      id: "crossref",
      label: "Crossref (DOI Academic Registry)",
      run: () =>
        fetchCrossrefResults(query, sourceFilter === "crossref" ? 10 : 4),
    },
    {
      id: "doaj",
      label: "DOAJ (Open Access Journals)",
      run: () => fetchDoajResults(query, sourceFilter === "doaj" ? 10 : 4),
    },
    {
      id: "openlibrary",
      label: "Open Library (Textbooks)",
      run: () =>
        fetchOpenLibraryResults(query, sourceFilter === "openlibrary" ? 10 : 3),
    },
  ];

  const activeFetchers =
    sourceFilter === "all"
      ? fetchers
      : fetchers.filter((f) => f.id === sourceFilter);

  const settled = await Promise.allSettled(activeFetchers.map((f) => f.run()));
  const buckets = settled.map((s) => (s.status === "fulfilled" ? s.value : []));
  const results = interleaveBySource(buckets, maxResults);

  const responseData: OfficialEducationSearchResponse = {
    query,
    educationQuery,
    results,
    googleLinks: buildGoogleOfficialEducationLinks(query),
    sourcesQueried: activeFetchers.map((f) => f.label),
    fetchedAt: new Date().toISOString(),
    cached: false,
  };

  if (results.length > 0) {
    if (searchCache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = searchCache.keys().next().value;
      if (oldestKey) searchCache.delete(oldestKey);
    }
    searchCache.set(cacheKey, {
      data: responseData,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });
  }

  return responseData;
}
