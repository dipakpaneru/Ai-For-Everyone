import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronRight,
  Clock,
  ExternalLink,
  Newspaper,
  RefreshCw,
  Rss,
  Search,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { SEO, buildBreadcrumbSchema, getSiteOrigin } from "../components/SEO";
import { NEWS_ARTICLES, NEWS_CATEGORIES } from "../data/newsData";
import { EDUCATION_TOOLS } from "../data/educationTools";

const NEWS_TOOLS_CATEGORY = "AI News, Journalism & Media Intelligence";
const FRONTIER_TOOLS_CATEGORY = "2026 Frontier Models, Agents & Creator AI";

interface OfficialRssItem {
  id: string;
  slug: string;
  title: string;
  link: string;
  summary: string;
  publishedAt: string;
  displayDate: string;
  sourceId: string;
  sourceName: string;
  sourceSiteUrl: string;
  category: string;
  author: string;
  isOfficial: true;
}

interface OfficialRssSourceSummary {
  id: string;
  name: string;
  category: string;
  siteUrl: string;
  itemCount: number;
  status: "synced" | "unavailable";
}

interface OfficialRssResponse {
  items: OfficialRssItem[];
  sources: OfficialRssSourceSummary[];
  lastUpdated: string;
  nextAutoRefreshMinutes: number;
}

function getSafeExternalUrl(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function Media() {
  const { slug } = useParams<{ slug?: string }>();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedRssSource, setSelectedRssSource] = useState<string | null>(null);
  const [visibleRssCount, setVisibleRssCount] = useState(9);

  const [rssItems, setRssItems] = useState<OfficialRssItem[]>([]);
  const [rssSources, setRssSources] = useState<OfficialRssSourceSummary[]>([]);
  const [rssLastUpdated, setRssLastUpdated] = useState<string | null>(null);
  const [rssLoading, setRssLoading] = useState<boolean>(true);
  const [rssRefreshing, setRssRefreshing] = useState<boolean>(false);
  const [rssError, setRssError] = useState<string | null>(null);

  const [directRssArticle, setDirectRssArticle] = useState<OfficialRssItem | null>(null);
  const [directRelatedRss, setDirectRelatedRss] = useState<OfficialRssItem[]>([]);
  const [directRssLoading, setDirectRssLoading] = useState<boolean>(false);

  const origin = getSiteOrigin();

  const loadOfficialRss = useCallback(async (forceRefresh = false) => {
    const cacheKey = "himexa_official_rss_cache_v2";
    if (!forceRefresh) {
      try {
        const cachedRaw = window.sessionStorage.getItem(cacheKey);
        if (cachedRaw) {
          const parsed = JSON.parse(cachedRaw) as { savedAt: number; data: OfficialRssResponse };
          if (Date.now() - parsed.savedAt < 10 * 60 * 1000 && Array.isArray(parsed.data?.items)) {
            setRssItems(parsed.data.items);
            setRssSources(Array.isArray(parsed.data.sources) ? parsed.data.sources : []);
            setRssLastUpdated(parsed.data.lastUpdated || null);
            setRssLoading(false);
            return;
          }
        }
      } catch {
        // Ignore storage read issues
      }
    }

    if (forceRefresh) {
      setRssRefreshing(true);
    }
    setRssError(null);

    try {
      const endpoint = forceRefresh ? "/api/news/rss?refresh=1" : "/api/news/rss";
      const response = await fetch(endpoint);
      if (!response.ok) {
        throw new Error("Could not sync official RSS feeds.");
      }
      const data: OfficialRssResponse = await response.json();
      setRssItems(Array.isArray(data.items) ? data.items : []);
      setRssSources(Array.isArray(data.sources) ? data.sources : []);
      setRssLastUpdated(data.lastUpdated || null);
      try {
        window.sessionStorage.setItem(cacheKey, JSON.stringify({ savedAt: Date.now(), data }));
      } catch {
        // Ignore quota errors
      }
    } catch {
      setRssError("Live official feeds are temporarily unavailable. Editorial briefings remain available below.");
    } finally {
      setRssLoading(false);
      setRssRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (slug) return;
    loadOfficialRss(false);
    const interval = window.setInterval(() => {
      loadOfficialRss(false);
    }, 30 * 60 * 1000);
    return () => window.clearInterval(interval);
  }, [slug, loadOfficialRss]);

  const selectedArticle = useMemo(
    () => (slug ? NEWS_ARTICLES.find((a) => a.slug === slug) || null : null),
    [slug]
  );

  // Resolve official RSS article by SEO slug when visiting /ai-news/:slug
  useEffect(() => {
    if (!slug || selectedArticle) {
      setDirectRssArticle(null);
      setDirectRelatedRss([]);
      setDirectRssLoading(false);
      return;
    }

    const fromLoaded = rssItems.find((item) => item.slug === slug);
    if (fromLoaded) {
      setDirectRssArticle(fromLoaded);
      setDirectRelatedRss(rssItems.filter((item) => item.slug !== slug).slice(0, 3));
      setDirectRssLoading(false);
      return;
    }

    let cancelled = false;
    setDirectRssLoading(true);
    fetch(`/api/news/rss/${encodeURIComponent(slug)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        if (data?.item) {
          setDirectRssArticle(data.item);
          setDirectRelatedRss(Array.isArray(data.related) ? data.related : []);
        } else {
          setDirectRssArticle(null);
          setDirectRelatedRss([]);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDirectRssArticle(null);
          setDirectRelatedRss([]);
        }
      })
      .finally(() => {
        if (!cancelled) setDirectRssLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, selectedArticle, rssItems]);

  const newsAiTools = useMemo(
    () => EDUCATION_TOOLS.filter((t) => t.category === NEWS_TOOLS_CATEGORY),
    []
  );
  const frontierAiTools = useMemo(
    () => EDUCATION_TOOLS.filter((t) => t.category === FRONTIER_TOOLS_CATEGORY),
    []
  );

  const syncedSources = useMemo(
    () => rssSources.filter((s) => s.status === "synced" && s.itemCount > 0),
    [rssSources]
  );

  const filteredRssItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rssItems.filter((item) => {
      const matchesSource = selectedRssSource ? item.sourceId === selectedRssSource : true;
      const matchesQuery = q
        ? item.title.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q) ||
          item.sourceName.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        : true;
      return matchesSource && matchesQuery;
    });
  }, [rssItems, search, selectedRssSource]);

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return NEWS_ARTICLES.filter((article) => {
      const matchesCat = selectedCategory ? article.category === selectedCategory : true;
      const matchesQuery = q
        ? article.title.toLowerCase().includes(q) ||
          article.desc.toLowerCase().includes(q) ||
          article.tags.some((t) => t.toLowerCase().includes(q))
        : true;
      return matchesCat && matchesQuery;
    });
  }, [search, selectedCategory]);

  const formattedUpdatedTime = useMemo(() => {
    if (!rssLastUpdated) return null;
    const d = new Date(rssLastUpdated);
    if (Number.isNaN(d.getTime())) return null;
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }, [rssLastUpdated]);

  // 1. Himexa Editorial Article Detail View (/ai-news/:slug)
  if (selectedArticle) {
    const relatedArticles = NEWS_ARTICLES.filter((a) => a.slug !== selectedArticle.slug).slice(0, 3);
    const articleJsonLd = [
      buildBreadcrumbSchema(origin, [
        { name: "Home", path: "/" },
        { name: "AI News", path: "/ai-news" },
        { name: selectedArticle.title, path: `/ai-news/${selectedArticle.slug}` },
      ]),
      {
        "@type": "NewsArticle",
        headline: selectedArticle.title,
        description: selectedArticle.desc,
        articleSection: selectedArticle.category,
        datePublished: selectedArticle.datePublished,
        dateModified: selectedArticle.datePublished,
        keywords: selectedArticle.tags.join(", "),
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": `${origin}/ai-news/${selectedArticle.slug}`,
        },
        author: {
          "@type": "Person",
          name: selectedArticle.author,
        },
        publisher: { "@id": `${origin}/#organization` },
        image: `${origin}/og-image.jpg`,
        inLanguage: "en-NP",
      },
    ];

    return (
      <div className="max-w-3xl mx-auto py-8 space-y-8">
        <SEO
          title={`${selectedArticle.title} | Himexa AI News`}
          description={selectedArticle.desc}
          type="article"
          canonicalPath={`/ai-news/${selectedArticle.slug}`}
          keywords={[selectedArticle.category, ...selectedArticle.tags, "Himexa AI News"]}
          jsonLd={articleJsonLd}
        />

        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
          <Link to="/" className="hover:text-foreground">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/ai-news" className="hover:text-foreground">AI News</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-foreground font-medium line-clamp-1">{selectedArticle.title}</span>
        </nav>

        <Link to="/ai-news">
          <Button variant="ghost" className="-ml-3 text-muted-foreground">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Himexa AI News
          </Button>
        </Link>

        <article>
          <Card className="overflow-hidden border-border">
            <div className="bg-primary/10 px-6 py-8 border-b space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary">{selectedArticle.category}</Badge>
                {selectedArticle.tags.map((tag) => (
                  <Badge key={tag} variant="outline" className="text-xs font-normal bg-background/60">
                    {tag}
                  </Badge>
                ))}
              </div>
              <h1 className="text-2xl md:text-4xl font-bold tracking-tight leading-tight">
                {selectedArticle.title}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" /> {selectedArticle.author}
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  <time dateTime={selectedArticle.datePublished}>{selectedArticle.displayDate}</time>
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> {selectedArticle.readTime}
                </span>
              </div>
            </div>
            <CardContent className="p-6 md:p-8 space-y-5 text-base leading-relaxed text-muted-foreground">
              <p className="text-foreground font-medium text-lg leading-relaxed">
                {selectedArticle.desc}
              </p>
              {selectedArticle.body.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}

              {selectedArticle.featuredTools && selectedArticle.featuredTools.length > 0 && (
                <div className="pt-6 mt-6 border-t border-border space-y-3">
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground">
                    AI Tools Mentioned in This Story
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {selectedArticle.featuredTools.map((toolName) => (
                      <Link
                        key={toolName}
                        to={`/ai-tools?q=${encodeURIComponent(toolName)}`}
                        className="inline-flex items-center gap-1.5 rounded-full border bg-muted/40 px-3.5 py-1.5 text-xs font-medium text-foreground hover:border-primary hover:text-primary transition-colors"
                      >
                        {toolName} <ArrowRight className="w-3 h-3" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </article>

        <section className="space-y-4 pt-4">
          <h2 className="text-xl font-bold tracking-tight">More from Himexa AI News</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {relatedArticles.map((item) => (
              <Link key={item.slug} to={`/ai-news/${item.slug}`} className="group block h-full">
                <Card className="h-full hover:border-primary/40 hover:shadow-md transition-all">
                  <CardHeader className="p-4 space-y-2">
                    <Badge variant="secondary" className="w-fit text-[10px]">
                      {item.category}
                    </Badge>
                    <CardTitle className="text-base leading-snug group-hover:text-primary transition-colors">
                      {item.title}
                    </CardTitle>
                    <CardDescription className="text-xs">{item.displayDate}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // 2. Official Auto-Updated RSS Story Detail View (/ai-news/:slug)
  if (slug && (directRssLoading || directRssArticle)) {
    if (directRssLoading && !directRssArticle) {
      return (
        <div className="max-w-3xl mx-auto py-12 space-y-6">
          <div className="h-8 w-48 bg-muted rounded animate-pulse" />
          <div className="h-64 w-full bg-muted/40 rounded-2xl animate-pulse" />
        </div>
      );
    }

    if (directRssArticle) {
      const safeOfficialHref = getSafeExternalUrl(directRssArticle.link);
      const safeSourceSite = getSafeExternalUrl(directRssArticle.sourceSiteUrl);
      const rssArticleJsonLd = [
        buildBreadcrumbSchema(origin, [
          { name: "Home", path: "/" },
          { name: "AI News", path: "/ai-news" },
          { name: directRssArticle.title, path: `/ai-news/${directRssArticle.slug}` },
        ]),
        {
          "@type": "NewsArticle",
          headline: directRssArticle.title,
          description: directRssArticle.summary,
          articleSection: directRssArticle.category,
          datePublished: directRssArticle.publishedAt,
          dateModified: directRssArticle.publishedAt,
          mainEntityOfPage: {
            "@type": "WebPage",
            "@id": `${origin}/ai-news/${directRssArticle.slug}`,
          },
          author: {
            "@type": "Organization",
            name: directRssArticle.sourceName,
          },
          publisher: { "@id": `${origin}/#organization` },
          image: `${origin}/og-image.jpg`,
          isBasedOn: safeOfficialHref || undefined,
        },
      ];

      return (
        <div className="max-w-3xl mx-auto py-8 space-y-8">
          <SEO
            title={`${directRssArticle.title} | ${directRssArticle.sourceName} via Himexa AI News`}
            description={directRssArticle.summary}
            type="article"
            canonicalPath={`/ai-news/${directRssArticle.slug}`}
            keywords={[directRssArticle.sourceName, directRssArticle.category, "Official AI News", "Himexa AI News"]}
            jsonLd={rssArticleJsonLd}
          />

          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
            <Link to="/" className="hover:text-foreground">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to="/ai-news" className="hover:text-foreground">AI News</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-foreground font-medium line-clamp-1">{directRssArticle.title}</span>
          </nav>

          <Link to="/ai-news">
            <Button variant="ghost" className="-ml-3 text-muted-foreground">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Official AI News Wire
            </Button>
          </Link>

          <article>
            <Card className="overflow-hidden border-border">
              <div className="bg-primary/10 px-6 py-8 border-b space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="default" className="gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> {directRssArticle.sourceName}
                  </Badge>
                  <Badge variant="secondary">{directRssArticle.category}</Badge>
                  <Badge variant="outline" className="text-xs font-normal bg-background/60">
                    Auto-Updated via Official RSS
                  </Badge>
                </div>
                <h1 className="text-2xl md:text-4xl font-bold tracking-tight leading-tight">
                  {directRssArticle.title}
                </h1>
                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" /> {directRssArticle.author}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    <time dateTime={directRssArticle.publishedAt}>{directRssArticle.displayDate}</time>
                  </span>
                </div>
              </div>

              <CardContent className="p-6 md:p-8 space-y-6 text-base leading-relaxed text-muted-foreground">
                <p className="text-foreground font-medium text-lg leading-relaxed">
                  {directRssArticle.summary}
                </p>
                <p>
                  This briefing was automatically syndicated via official RSS from{" "}
                  <strong className="text-foreground">{directRssArticle.sourceName}</strong>. Read the
                  complete official announcement directly at the publisher below, or ask the Himexa AI
                  Copilot to break down practical takeaways for learners, builders, and SMEs in Nepal.
                </p>

                <div className="flex flex-wrap gap-3 pt-2">
                  {safeOfficialHref && (
                    <a href={safeOfficialHref} target="_blank" rel="noopener noreferrer">
                      <Button>
                        Read Full Official Release <ExternalLink className="w-4 h-4 ml-2" />
                      </Button>
                    </a>
                  )}
                  <Link
                    to={`/ai-copilot?message=${encodeURIComponent(
                      `Analyze this official AI announcement and explain key takeaways for builders and businesses in Nepal: "${directRssArticle.title}" (${directRssArticle.sourceName})`
                    )}`}
                  >
                    <Button variant="outline">
                      <Sparkles className="w-4 h-4 mr-2" /> Analyze with Himexa AI Copilot
                    </Button>
                  </Link>
                  {safeSourceSite && (
                    <a href={safeSourceSite} target="_blank" rel="noopener noreferrer">
                      <Button variant="ghost">Visit {directRssArticle.sourceName}</Button>
                    </a>
                  )}
                </div>
              </CardContent>
            </Card>
          </article>

          {directRelatedRss.length > 0 && (
            <section className="space-y-4 pt-4">
              <h2 className="text-xl font-bold tracking-tight">Latest Official AI Releases</h2>
              <div className="grid sm:grid-cols-3 gap-4">
                {directRelatedRss.map((item) => (
                  <Link key={item.slug} to={`/ai-news/${item.slug}`} className="group block h-full">
                    <Card className="h-full hover:border-primary/40 hover:shadow-md transition-all">
                      <CardHeader className="p-4 space-y-2">
                        <Badge variant="secondary" className="w-fit text-[10px]">
                          {item.sourceName}
                        </Badge>
                        <CardTitle className="text-base leading-snug group-hover:text-primary transition-colors">
                          {item.title}
                        </CardTitle>
                        <CardDescription className="text-xs">{item.displayDate}</CardDescription>
                      </CardHeader>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      );
    }
  }

  const blogJsonLd = [
    buildBreadcrumbSchema(origin, [
      { name: "Home", path: "/" },
      { name: "AI News", path: "/ai-news" },
    ]),
    {
      "@type": "Blog",
      name: "Himexa AI News — Official Auto-Updated RSS & Nepal Briefings",
      description:
        "Auto-updated official AI research announcements via RSS from leading AI labs alongside Nepal AI briefings, journalism tools, and SME case studies.",
      url: `${origin}/ai-news`,
      publisher: { "@id": `${origin}/#organization` },
      blogPost: [
        ...rssItems.slice(0, 12).map((item) => ({
          "@type": "NewsArticle",
          headline: item.title,
          description: item.summary,
          url: `${origin}/ai-news/${item.slug}`,
          datePublished: item.publishedAt,
          articleSection: item.category,
          author: { "@type": "Organization", name: item.sourceName },
        })),
        ...NEWS_ARTICLES.map((a) => ({
          "@type": "BlogPosting",
          headline: a.title,
          description: a.desc,
          url: `${origin}/ai-news/${a.slug}`,
          datePublished: a.datePublished,
          articleSection: a.category,
          author: { "@type": "Person", name: a.author },
        })),
      ],
    },
  ];

  return (
    <div className="flex flex-col gap-10 max-w-6xl mx-auto py-8">
      <SEO
        title="Himexa AI News — Official Auto-Updated RSS & Briefings"
        description="Read live auto-updated AI announcements directly from official AI lab RSS feeds alongside Nepal AI guides, journalism tools, and SME case studies."
        canonicalPath="/ai-news"
        keywords={[
          "official AI news RSS",
          "Nepal AI news 2026",
          "OpenAI Google DeepMind Hugging Face RSS",
          "AI news tools",
          "AI journalism tools",
          "Himexa AI News",
        ]}
        jsonLd={blogJsonLd}
      />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">
            Official RSS Auto-Updated Newsroom
          </Badge>
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight">Himexa AI News &amp; Media</h1>
          <p className="text-muted-foreground text-lg">
            Automatically synced official announcements from leading AI labs via RSS, paired with Nepal AI briefings and journalism tools.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="/rss.xml" target="_blank" rel="noopener noreferrer">
            <Button variant="default" size="sm" className="rounded-full">
              <Rss className="w-4 h-4 mr-1.5" /> Official RSS Feed
            </Button>
          </a>
          <Link to={`/ai-tools?category=${encodeURIComponent(NEWS_TOOLS_CATEGORY)}`}>
            <Button variant="outline" size="sm" className="rounded-full">
              <Newspaper className="w-4 h-4 mr-1.5" /> {newsAiTools.length} News AI Tools
            </Button>
          </Link>
          <Link to={`/ai-tools?category=${encodeURIComponent(FRONTIER_TOOLS_CATEGORY)}`}>
            <Button variant="outline" size="sm" className="rounded-full">
              <Sparkles className="w-4 h-4 mr-1.5" /> {frontierAiTools.length} Frontier Tools
            </Button>
          </Link>
        </div>
      </div>

      {/* Unified Search */}
      <div className="relative max-w-xl">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search official AI lab updates, Nepal policy, tools, or case studies..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 bg-background"
        />
      </div>

      {/* Live Official RSS Auto-Updated News Wire */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-primary" />
              Official AI News Wire (Auto-Updated via RSS)
            </h2>
            <p className="text-sm text-muted-foreground">
              Directly pulled every 15 minutes from verified official AI lab &amp; research RSS feeds
              {syncedSources.length > 0 ? ` (${syncedSources.length} official feeds active` : ""}
              {formattedUpdatedTime ? ` · Updated ${formattedUpdatedTime})` : syncedSources.length > 0 ? ")" : ""}.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => loadOfficialRss(true)}
              disabled={rssRefreshing || rssLoading}
            >
              <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${rssRefreshing ? "animate-spin" : ""}`} />
              {rssRefreshing ? "Updating..." : "Refresh Official Feed"}
            </Button>
          </div>
        </div>

        {syncedSources.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <Badge
              variant={selectedRssSource === null ? "default" : "outline"}
              className="cursor-pointer py-1 px-3"
              onClick={() => {
                setSelectedRssSource(null);
                setVisibleRssCount(9);
              }}
            >
              All Official ({rssItems.length})
            </Badge>
            {syncedSources.map((src) => (
              <Badge
                key={src.id}
                variant={selectedRssSource === src.id ? "default" : "outline"}
                className="cursor-pointer py-1 px-3"
                onClick={() => {
                  setSelectedRssSource(src.id === selectedRssSource ? null : src.id);
                  setVisibleRssCount(9);
                }}
              >
                {src.name} ({src.itemCount})
              </Badge>
            ))}
          </div>
        )}

        {rssLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Card key={idx} className="h-56 animate-pulse bg-muted/20 border-border/60">
                <CardHeader className="space-y-3">
                  <div className="h-4 w-28 bg-muted rounded" />
                  <div className="h-5 w-full bg-muted rounded" />
                  <div className="h-5 w-3/4 bg-muted rounded" />
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="h-3 w-full bg-muted rounded" />
                  <div className="h-3 w-5/6 bg-muted rounded" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : rssError ? (
          <div className="rounded-xl border border-border bg-muted/20 p-5 text-sm text-muted-foreground flex items-center justify-between gap-4">
            <span>{rssError}</span>
            <Button variant="outline" size="sm" onClick={() => loadOfficialRss(true)}>
              Retry Sync
            </Button>
          </div>
        ) : filteredRssItems.length > 0 ? (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredRssItems.slice(0, visibleRssCount).map((item) => {
                const safeHref = getSafeExternalUrl(item.link);
                return (
                  <Card
                    key={`${item.id}-${item.slug}`}
                    className="h-full flex flex-col justify-between hover:shadow-md hover:border-primary/40 transition-all"
                  >
                    <CardHeader className="space-y-2.5 pb-3">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="secondary" className="text-[11px] font-medium">
                          {item.sourceName}
                        </Badge>
                        <time
                          dateTime={item.publishedAt}
                          className="text-xs text-muted-foreground shrink-0"
                        >
                          {item.displayDate}
                        </time>
                      </div>
                      <CardTitle className="text-lg leading-snug">
                        <Link
                          to={`/ai-news/${item.slug}`}
                          className="hover:text-primary transition-colors"
                        >
                          {item.title}
                        </Link>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="mt-auto space-y-4">
                      <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                        {item.summary}
                      </p>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/60">
                        <Link
                          to={`/ai-news/${item.slug}`}
                          className="text-xs font-semibold text-primary inline-flex items-center hover:underline"
                        >
                          Read Briefing <ArrowRight className="w-3.5 h-3.5 ml-1" />
                        </Link>
                        <div className="flex items-center gap-3">
                          {safeHref && (
                            <a
                              href={safeHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-medium text-muted-foreground hover:text-primary inline-flex items-center gap-1"
                              title={`Open original post on ${item.sourceName}`}
                            >
                              Source <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                          <Link
                            to={`/ai-copilot?message=${encodeURIComponent(
                              `Summarize this official AI announcement and explain why it matters for learners and businesses in Nepal: "${item.title}" (${item.sourceName})`
                            )}`}
                            className="text-xs font-medium text-muted-foreground hover:text-primary inline-flex items-center gap-1"
                          >
                            <Sparkles className="w-3 h-3" /> Ask AI
                          </Link>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {filteredRssItems.length > visibleRssCount && (
              <div className="flex justify-center pt-2">
                <Button
                  variant="outline"
                  onClick={() => setVisibleRssCount((prev) => prev + 9)}
                >
                  Load More Official Updates ({filteredRssItems.length - visibleRssCount} remaining)
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">
            No official RSS stories matched your current filter.
          </div>
        )}
      </section>

      {/* Featured News & Journalism AI Tools Spotlight */}
      <section className="rounded-2xl border bg-muted/20 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
              <Newspaper className="w-5 h-5 text-primary" />
              Featured News, Research &amp; Fact-Checking AI Tools
            </h2>
            <p className="text-sm text-muted-foreground">
              Verify breaking stories, compare media bias, and generate cited briefings faster.
            </p>
          </div>
          <Link
            to={`/ai-tools?category=${encodeURIComponent(NEWS_TOOLS_CATEGORY)}`}
            className="text-sm font-medium text-primary hover:underline inline-flex items-center shrink-0"
          >
            View all {newsAiTools.length} News AI Tools <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {newsAiTools.slice(0, 6).map((tool) => {
            const safeToolHref =
              getSafeExternalUrl(tool.url) ||
              `https://www.google.com/search?q=${encodeURIComponent(tool.name + " AI")}`;
            return (
              <a
                key={tool.id}
                href={safeToolHref}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-xl border bg-card p-4 flex flex-col justify-between gap-2 hover:border-primary/50 hover:shadow-sm transition-all"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm group-hover:text-primary transition-colors">
                      {tool.name}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary shrink-0" />
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                    {tool.description}
                  </p>
                </div>
                {tool.origin && (
                  <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                    {tool.origin}
                  </span>
                )}
              </a>
            );
          })}
        </div>
      </section>

      {/* Himexa Editorial Briefings & Nepal Guides */}
      <section className="space-y-5">
        <div className="space-y-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Himexa Editorial Briefings &amp; Nepal AI Guides</h2>
            <p className="text-sm text-muted-foreground">
              Original deep-dives, local SME case studies, policy explainers, and playbooks published by the Himexa desk.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge
              variant={selectedCategory === null ? "default" : "outline"}
              className="cursor-pointer py-1 px-3"
              onClick={() => setSelectedCategory(null)}
            >
              All ({NEWS_ARTICLES.length})
            </Badge>
            {NEWS_CATEGORIES.map((cat) => (
              <Badge
                key={cat}
                variant={selectedCategory === cat ? "default" : "outline"}
                className="cursor-pointer py-1 px-3"
                onClick={() => setSelectedCategory(cat === selectedCategory ? null : cat)}
              >
                {cat}
              </Badge>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArticles.length > 0 ? (
            filteredArticles.map((article) => (
              <Link key={article.slug} to={`/ai-news/${article.slug}`} className="group block h-full">
                <Card className="h-full flex flex-col overflow-hidden hover:shadow-md hover:border-primary/40 transition-all">
                  <div className="aspect-video bg-primary/10 relative flex items-center justify-center">
                    <Badge variant="secondary" className="absolute top-3 left-3">
                      {article.category}
                    </Badge>
                    <Badge variant="outline" className="absolute top-3 right-3 bg-background/80 text-[10px]">
                      {article.readTime}
                    </Badge>
                    <BookOpen className="w-10 h-10 text-primary/30 group-hover:scale-110 transition-transform" />
                  </div>
                  <CardHeader>
                    <CardTitle className="text-xl leading-tight group-hover:text-primary transition-colors">
                      {article.title}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-2 text-xs">
                      <time dateTime={article.datePublished}>{article.displayDate}</time>
                      <span>·</span>
                      <span>{article.author}</span>
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="mt-auto space-y-3">
                    <p className="text-sm text-muted-foreground line-clamp-3">{article.desc}</p>
                    <div className="text-xs font-semibold text-primary flex items-center">
                      Read Article <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))
          ) : (
            <div className="col-span-full text-center py-16 text-muted-foreground">
              No editorial articles matched your filter. Try clearing your search.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
