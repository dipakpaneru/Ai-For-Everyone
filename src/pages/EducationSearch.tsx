import { useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
  Search,
  ExternalLink,
  BookOpen,
  ShieldCheck,
  Sparkles,
  Loader2,
  GraduationCap,
  Globe,
  FileText,
  Library,
  ArrowRight,
  MessageSquare,
} from "lucide-react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { SEO, buildBreadcrumbSchema, getSiteOrigin } from "../components/SEO";

type SourceFilterId =
  | "all"
  | "eric"
  | "arxiv"
  | "crossref"
  | "doaj"
  | "openlibrary"
  | "wikipedia";

interface OfficialResult {
  id: string;
  title: string;
  url: string;
  snippet: string;
  sourceId: Exclude<SourceFilterId, "all">;
  sourceName: string;
  authorityBadge: string;
  domain: string;
  publishedYear?: string;
  authors?: string;
}

interface GoogleOfficialLink {
  label: string;
  description: string;
  url: string;
  badge: string;
}

interface OfficialSearchPayload {
  query: string;
  educationQuery: string;
  results: OfficialResult[];
  googleLinks: GoogleOfficialLink[];
  sourcesQueried: string[];
  fetchedAt: string;
  cached: boolean;
}

const SOURCE_TABS: Array<{ id: SourceFilterId; label: string; short: string }> = [
  { id: "all", label: "All Official Sources", short: "All Official" },
  { id: "eric", label: "U.S. Dept. of Ed (ERIC)", short: "ERIC (.gov)" },
  { id: "arxiv", label: "Cornell arXiv", short: "arXiv" },
  { id: "crossref", label: "Peer-Reviewed (DOI)", short: "Crossref DOI" },
  { id: "doaj", label: "Open Journals (DOAJ)", short: "DOAJ" },
  { id: "openlibrary", label: "Open Textbooks", short: "Textbooks" },
  { id: "wikipedia", label: "Wikimedia", short: "Encyclopedia" },
];

const SUGGESTED_TOPICS = [
  "Artificial Intelligence",
  "Photosynthesis",
  "Quantum Computing",
  "Macroeconomics",
  "Human Anatomy",
  "Climate Science",
  "Data Structures & Algorithms",
  "World History",
];

function getSafeExternalUrl(raw?: string): string | null {
  if (!raw || typeof raw !== "string") return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

export function EducationSearch() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = (searchParams.get("q") || "").trim().slice(0, 180);

  const [inputValue, setInputValue] = useState(initialQuery);
  const [activeQuery, setActiveQuery] = useState(initialQuery);
  const [sourceFilter, setSourceFilter] = useState<SourceFilterId>("all");

  const [searchData, setSearchData] = useState<OfficialSearchPayload | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const [aiOverview, setAiOverview] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const aiAbortRef = useRef<AbortController | null>(null);
  const searchAbortRef = useRef<AbortController | null>(null);
  const lastLoadedQueryRef = useRef<string>("");

  const fetchOfficialResults = useCallback(
    async (query: string, source: SourceFilterId) => {
      const trimmed = query.trim();
      searchAbortRef.current?.abort();

      if (!trimmed) {
        setSearchData(null);
        setSearchError(null);
        setIsSearching(false);
        return;
      }

      const controller = new AbortController();
      searchAbortRef.current = controller;

      setIsSearching(true);
      setSearchError(null);
      try {
        const res = await fetch(
          `/api/education-search?q=${encodeURIComponent(trimmed)}&source=${encodeURIComponent(source)}`,
          { signal: controller.signal }
        );
        if (!res.ok) {
          const errBody = await res.json().catch(() => ({}));
          throw new Error(errBody.error || "Failed to load official educational results.");
        }
        const data = (await res.json()) as OfficialSearchPayload;
        if (searchAbortRef.current === controller) {
          setSearchData(data);
        }
      } catch (err: any) {
        if (err?.name !== "AbortError" && searchAbortRef.current === controller) {
          setSearchError(err?.message || "Unable to search official sources right now.");
        }
      } finally {
        if (searchAbortRef.current === controller) {
          setIsSearching(false);
        }
      }
    },
    []
  );

  const fetchAiOverview = useCallback(async (query: string) => {
    const trimmed = query.trim();
    aiAbortRef.current?.abort();

    if (!trimmed) {
      setAiOverview("");
      setAiError(null);
      setIsAiLoading(false);
      return;
    }

    const controller = new AbortController();
    aiAbortRef.current = controller;

    setAiOverview("");
    setAiError(null);
    setIsAiLoading(true);

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          message: `Give a clear educational study overview of: ${trimmed}`,
          messages: [
            {
              role: "user",
              content: `Give a clear, structured educational study overview of "${trimmed}" using official academic and educational sources. Include Core Definition, Key Learning Concepts, and Recommended Study Path.`,
            },
          ],
          industry: "Education & Academic Research",
          useCase: "Official Education Search Overview",
          provider: "gemini",
        }),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error || "Unable to generate AI study overview.");
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error("Streaming is unavailable.");

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let boundary = buffer.indexOf("\n\n");
        while (boundary !== -1) {
          const chunkStr = buffer.slice(0, boundary);
          buffer = buffer.slice(boundary + 2);
          if (chunkStr.startsWith("data: ")) {
            const dataStr = chunkStr.slice(6).trim();
            if (dataStr && dataStr !== "[DONE]") {
              try {
                const parsed = JSON.parse(dataStr);
                if (parsed?.error) {
                  setAiError(parsed.error);
                } else if (parsed?.text) {
                  setAiOverview((prev) => prev + parsed.text);
                }
              } catch {
                // ignore malformed SSE chunk
              }
            }
          }
          boundary = buffer.indexOf("\n\n");
        }
      }
    } catch (err: any) {
      if (err?.name !== "AbortError") {
        setAiError(err?.message || "AI study overview is temporarily unavailable.");
      }
    } finally {
      if (aiAbortRef.current === controller) {
        setIsAiLoading(false);
      }
    }
  }, []);

  const executeSearch = useCallback(
    (query: string, source: SourceFilterId = "all") => {
      const cleaned = query.trim().slice(0, 180);
      if (!cleaned) return;
      lastLoadedQueryRef.current = cleaned;
      setInputValue(cleaned);
      setActiveQuery(cleaned);
      setSourceFilter(source);
      setSearchParams({ q: cleaned });
      fetchOfficialResults(cleaned, source);
      fetchAiOverview(cleaned);
    },
    [fetchOfficialResults, fetchAiOverview, setSearchParams]
  );

  // Sync with URL ?q= parameter on initial load and browser Back/Forward navigation
  useEffect(() => {
    const urlQuery = (searchParams.get("q") || "").trim().slice(0, 180);
    if (urlQuery === lastLoadedQueryRef.current) return;
    lastLoadedQueryRef.current = urlQuery;
    setInputValue(urlQuery);
    setActiveQuery(urlQuery);
    setSourceFilter("all");
    fetchOfficialResults(urlQuery, "all");
    fetchAiOverview(urlQuery);
  }, [searchParams, fetchOfficialResults, fetchAiOverview]);

  useEffect(() => {
    return () => {
      searchAbortRef.current?.abort();
      aiAbortRef.current?.abort();
    };
  }, []);

  const handleSourceChange = (nextSource: SourceFilterId) => {
    setSourceFilter(nextSource);
    if (activeQuery) {
      fetchOfficialResults(activeQuery, nextSource);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeSearch(inputValue, sourceFilter);
  };

  const origin = getSiteOrigin();
  const pageJsonLd = [
    buildBreadcrumbSchema(origin, [
      { name: "Home", path: "/" },
      { name: "Official Education Search", path: "/education-search" },
    ]),
    {
      "@type": "WebApplication",
      name: "Himexa Google & Official Education Search",
      url: `${origin}/education-search`,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Any",
      description:
        "Search any topic across verified official educational data sources including U.S. Department of Education ERIC, Cornell arXiv, Crossref peer-reviewed DOI journals, DOAJ, Open Library textbooks, Wikimedia, Google Official (.edu/.gov), and Google Scholar.",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
  ];

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-8">
      <SEO
        title={
          activeQuery
            ? `${activeQuery} — Official Education Search | Himexa`
            : "Google & Official Education Search Engine | Himexa"
        }
        description="Search anything and discover official educational results from U.S. Department of Education (ERIC), Cornell arXiv, Crossref peer-reviewed DOI journals, DOAJ, Open Library textbooks, Wikimedia, Google Official (.edu/.gov), and Google Scholar."
        keywords={[
          "Google education search",
          "official education sources",
          "Google Scholar search",
          "ERIC US Department of Education",
          "arXiv research search",
          "peer reviewed academic search",
          "Himexa education search",
        ]}
        jsonLd={pageJsonLd}
      />

      {/* Hero Search Header */}
      <section className="rounded-3xl border bg-gradient-to-b from-primary/5 via-background to-background p-6 md:p-10 shadow-sm">
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary">
            <ShieldCheck className="w-3.5 h-3.5" />
            Official Data Sources Only · Education-First Google & Academic Search
          </div>

          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            Google &amp; Official Education Search
          </h1>

          <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
            Search any topic in the world and get verified educational results strictly from official sources —{" "}
            <span className="font-medium text-foreground">U.S. Dept. of Education (ERIC)</span>,{" "}
            <span className="font-medium text-foreground">Cornell arXiv</span>,{" "}
            <span className="font-medium text-foreground">Crossref DOI</span>,{" "}
            <span className="font-medium text-foreground">DOAJ</span>,{" "}
            <span className="font-medium text-foreground">Open Library Textbooks</span>,{" "}
            <span className="font-medium text-foreground">Wikimedia</span>, and{" "}
            <span className="font-medium text-foreground">Google Official (.edu &amp; .gov)</span>.
          </p>

          <form onSubmit={handleSubmit} className="pt-2">
            <div className="relative flex items-center gap-2 bg-background border-2 border-primary/20 focus-within:border-primary rounded-full p-1.5 shadow-md transition-colors">
              <Search className="w-5 h-5 text-muted-foreground ml-3 shrink-0" />
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Search any subject, concept, paper, or textbook (e.g., Quantum Computing, Biology, Python)..."
                className="border-0 shadow-none focus-visible:ring-0 bg-transparent text-sm md:text-base h-11"
                aria-label="Search official educational sources"
              />
              <Button
                type="submit"
                disabled={isSearching || !inputValue.trim()}
                className="rounded-full px-6 h-10 shrink-0"
              >
                {isSearching ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    Search
                    <ArrowRight className="w-4 h-4 ml-1.5" />
                  </>
                )}
              </Button>
            </div>
          </form>

          {/* Quick Suggested Topics */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            <span className="text-xs text-muted-foreground mr-1">Try:</span>
            {SUGGESTED_TOPICS.map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => executeSearch(topic, sourceFilter)}
                className="text-xs px-3 py-1 rounded-full border bg-background hover:bg-primary/10 hover:border-primary/30 hover:text-primary transition-colors"
              >
                {topic}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Source Filter Tabs */}
      {activeQuery && (
        <div className="flex flex-wrap items-center gap-2 border-b pb-4">
          {SOURCE_TABS.map((tab) => {
            const active = sourceFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSourceChange(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground border-primary shadow-sm"
                    : "bg-background text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Results & AI Study Overview Grid */}
      {activeQuery ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: AI Educational Overview + Live Official Results */}
          <div className="lg:col-span-8 space-y-6">
            {/* AI Education Overview (Google AI Overview style, strictly educational & official) */}
            <Card className="border-primary/20 bg-primary/[0.02] shadow-sm overflow-hidden">
              <div className="px-5 py-3.5 border-b bg-primary/5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <h2 className="text-sm font-semibold text-primary">
                    AI Official Education Overview
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-[11px] bg-background">
                    Grounded in Official Sources
                  </Badge>
                  <Link
                    to={`/ai-copilot?message=${encodeURIComponent(`Teach me more about ${activeQuery} with official educational references`)}`}
                    className="text-xs font-medium text-primary hover:underline inline-flex items-center gap-1"
                  >
                    <MessageSquare className="w-3.5 h-3.5" /> Ask Deeper
                  </Link>
                </div>
              </div>
              <CardContent className="p-5">
                {isAiLoading && !aiOverview ? (
                  <div className="flex items-center gap-3 text-sm text-muted-foreground py-2">
                    <Loader2 className="w-4 h-4 animate-spin text-primary" />
                    Synthesizing official educational sources for &ldquo;{activeQuery}&rdquo;...
                  </div>
                ) : aiError && !aiOverview ? (
                  <p className="text-sm text-muted-foreground">{aiError}</p>
                ) : (
                  <div className="prose prose-sm dark:prose-invert max-w-none leading-relaxed">
                    <Markdown remarkPlugins={[remarkGfm]}>{aiOverview}</Markdown>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Official Search Results List */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-primary" />
                  Verified Official Educational Results
                  {searchData && !isSearching && (
                    <span className="text-xs font-normal text-muted-foreground">
                      ({searchData.results.length} official records)
                    </span>
                  )}
                </h2>
              </div>

              {isSearching && (
                <div className="space-y-3">
                  {[1, 2, 3, 4].map((n) => (
                    <Card key={n} className="p-5 animate-pulse">
                      <div className="h-3 w-40 bg-muted rounded mb-3" />
                      <div className="h-5 w-3/4 bg-muted rounded mb-2" />
                      <div className="h-3 w-full bg-muted rounded mb-1.5" />
                      <div className="h-3 w-5/6 bg-muted rounded" />
                    </Card>
                  ))}
                </div>
              )}

              {!isSearching && searchError && (
                <Card className="p-6 border-destructive/30 bg-destructive/5 text-sm text-destructive">
                  {searchError}
                </Card>
              )}

              {!isSearching && !searchError && searchData && searchData.results.length === 0 && (
                <Card className="p-8 text-center space-y-3">
                  <BookOpen className="w-8 h-8 text-muted-foreground mx-auto" />
                  <p className="font-medium">No matching records in this filter yet.</p>
                  <p className="text-sm text-muted-foreground">
                    Try switching to <strong>All Official Sources</strong> or use the{" "}
                    <strong>Google Official (.edu &amp; .gov)</strong> links on the right.
                  </p>
                </Card>
              )}

              {!isSearching &&
                searchData &&
                searchData.results.map((item) => {
                  const safeUrl = getSafeExternalUrl(item.url);
                  if (!safeUrl) return null;
                  return (
                    <Card
                      key={item.id}
                      className="hover:border-primary/40 transition-colors shadow-xs"
                    >
                      <CardContent className="p-5 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs text-muted-foreground min-w-0">
                            {item.domain ? (
                              <img
                                src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(item.domain)}&sz=32`}
                                alt=""
                                className="w-4 h-4 rounded-xs shrink-0"
                              />
                            ) : (
                              <Globe className="w-4 h-4 shrink-0" />
                            )}
                            <span className="font-medium text-foreground/80 truncate">
                              {item.sourceName}
                            </span>
                            {item.publishedYear && (
                              <span className="text-muted-foreground">· {item.publishedYear}</span>
                            )}
                          </div>
                          <Badge
                            variant="secondary"
                            className="text-[11px] font-medium flex items-center gap-1 shrink-0"
                          >
                            <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                            {item.authorityBadge}
                          </Badge>
                        </div>

                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block group"
                        >
                          <h3 className="text-base font-semibold text-primary group-hover:underline leading-snug">
                            {item.title}
                          </h3>
                        </a>

                        {item.authors && (
                          <p className="text-xs text-muted-foreground">
                            By {item.authors}
                          </p>
                        )}

                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {item.snippet}
                        </p>

                        <div className="pt-1 flex items-center justify-between gap-2 text-xs">
                          <span className="text-muted-foreground truncate">{item.domain}</span>
                          <a
                            href={safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-primary hover:underline shrink-0"
                          >
                            Open Official Source
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
            </div>
          </div>

          {/* Right Sidebar: Google Official Search Links + Verified Registries */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
            <Card className="border-primary/15 shadow-sm">
              <CardContent className="p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-primary" />
                  <h2 className="font-semibold text-sm">
                    Search on Google (Official Education Filters)
                  </h2>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Open &ldquo;{activeQuery}&rdquo; directly on Google pre-filtered to official universities (`.edu`), government education databases (`.gov`), Google Scholar, and textbooks.
                </p>
                <div className="space-y-2.5">
                  {(searchData?.googleLinks || []).map((gLink) => {
                    const safeUrl = getSafeExternalUrl(gLink.url);
                    if (!safeUrl) return null;
                    return (
                      <a
                        key={gLink.label}
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block p-3 rounded-xl border bg-background hover:border-primary/40 hover:bg-primary/5 transition-colors group"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-xs font-semibold text-foreground group-hover:text-primary flex items-center gap-1.5">
                            <Search className="w-3.5 h-3.5 text-primary" />
                            {gLink.label}
                          </span>
                          <ExternalLink className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary shrink-0" />
                        </div>
                        <p className="text-[11px] text-muted-foreground leading-relaxed">
                          {gLink.description}
                        </p>
                      </a>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-muted/30">
              <CardContent className="p-5 space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Library className="w-3.5 h-3.5" /> Official Data Providers
                </h3>
                <ul className="space-y-2 text-xs text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-foreground">ERIC (.gov)</strong> — U.S. Department of Education Institute of Education Sciences
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-foreground">arXiv</strong> — Cornell University open-access STEM &amp; research archive
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-foreground">Crossref DOI</strong> — Official academic publisher &amp; peer-reviewed DOI registry
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-foreground">DOAJ</strong> — Directory of Open Access Peer-Reviewed Journals
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-foreground">Open Library &amp; Wikimedia</strong> — Open textbooks &amp; verified reference knowledge
                    </span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </aside>
        </div>
      ) : (
        /* Initial Discovery Grid Before First Search */
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Card className="p-6 space-y-3 border-primary/10">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h2 className="font-semibold">100% Official Data Sources</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Every query pulls live records directly from government education databases (ERIC .gov), Cornell University arXiv, peer-reviewed Crossref DOI journals, DOAJ, and open textbooks.
            </p>
          </Card>

          <Card className="p-6 space-y-3 border-primary/10">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <Globe className="w-5 h-5" />
            </div>
            <h2 className="font-semibold">Google Official Education Filters</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Instantly extend any search into Google filtered to `.edu` &amp; `.gov` domains, Google Scholar peer-reviewed papers, Google Books textbooks, and MIT OpenCourseWare.
            </p>
          </Card>

          <Card className="p-6 space-y-3 border-primary/10">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <h2 className="font-semibold">AI Study Overview</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Get a clear, structured learning summary grounded in the live official sources retrieved for your query, with zero ads and zero unverified blogs.
            </p>
          </Card>
        </section>
      )}
    </div>
  );
}
