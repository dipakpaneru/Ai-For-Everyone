import { useState, useRef, useMemo, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  EDUCATION_TOOLS,
  TOOL_AGE_CATEGORIES,
  WORLD_REGIONS,
  COUNTRY_TO_REGION,
  Tool,
} from "@/src/data/educationTools";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Search,
  ExternalLink,
  Globe,
  Upload,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  MapPin,
  Bookmark,
} from "lucide-react";
import Papa from "papaparse";
import { SEO, buildBreadcrumbSchema, getSiteOrigin } from "@/src/components/SEO";

const PAGE_SIZE = 36;
const INITIAL_CATEGORY_LIMIT = 14;
const INITIAL_COUNTRY_LIMIT = 18;
const MAX_CSV_BYTES = 2 * 1024 * 1024; // 2 MB
const MAX_CSV_ROWS = 500;
const FEATURED_CATEGORIES = [
  "Global & Regional Sovereign AI Platforms",
  "2026 Frontier Models, Agents & Creator AI",
  "AI News, Journalism & Media Intelligence",
];

function getSafeExternalUrl(raw?: string): string | null {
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

export function EducationTools() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(() => searchParams.get("q") || "");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(() => searchParams.get("category") || null);
  const [selectedAgeGroup, setSelectedAgeGroup] = useState<string | null>(null);
  const [selectedRegion, setSelectedRegion] = useState<string | null>(() => searchParams.get("region") || null);
  const [selectedOrigin, setSelectedOrigin] = useState<string | null>(() => searchParams.get("origin") || null);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [showAllCountries, setShowAllCountries] = useState(false);
  const [uploadedTools, setUploadedTools] = useState<Tool[]>([]);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [importNotice, setImportNotice] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [savedToolIds, setSavedToolIds] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem("himexa_saved_tools_v1");
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
    } catch {
      return [];
    }
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const toggleSaveTool = (toolId: string) => {
    setSavedToolIds((prev) => {
      const next = prev.includes(toolId)
        ? prev.filter((id) => id !== toolId)
        : [toolId, ...prev];
      try {
        window.localStorage.setItem("himexa_saved_tools_v1", JSON.stringify(next));
      } catch {
        // ignore storage quota issues
      }
      return next;
    });
  };

  useEffect(() => {
    const q = searchParams.get("q") || "";
    const cat = searchParams.get("category") || null;
    const reg = searchParams.get("region") || null;
    const orig = searchParams.get("origin") || null;

    if (q !== search) {
      setSearch(q);
      setVisibleCount(PAGE_SIZE);
    }
    if (cat !== selectedCategory) {
      setSelectedCategory(cat);
      setVisibleCount(PAGE_SIZE);
    }
    if (reg !== selectedRegion) {
      setSelectedRegion(reg);
      setVisibleCount(PAGE_SIZE);
    }
    if (orig !== selectedOrigin) {
      setSelectedOrigin(orig);
      setVisibleCount(PAGE_SIZE);
    }
  }, [searchParams]);

  const allTools = useMemo(() => [...EDUCATION_TOOLS, ...uploadedTools], [uploadedTools]);

  const dynamicCategories = useMemo(() => {
    const unique = Array.from(new Set(allTools.map((t) => t.category || "Uncategorized"))).sort();
    const pinned = FEATURED_CATEGORIES.filter((c) => unique.includes(c));
    const rest = unique.filter((c) => !FEATURED_CATEGORIES.includes(c));
    return [...pinned, ...rest];
  }, [allTools]);

  const countryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const tool of allTools) {
      if (tool.origin && tool.origin !== "Global") {
        map.set(tool.origin, (map.get(tool.origin) || 0) + 1);
      }
    }
    return map;
  }, [allTools]);

  const allCountriesSorted = useMemo(() => {
    return Array.from(countryCounts.keys()).sort((a, b) => {
      if (a === "Nepal") return -1;
      if (b === "Nepal") return 1;
      const diff = (countryCounts.get(b) || 0) - (countryCounts.get(a) || 0);
      return diff !== 0 ? diff : a.localeCompare(b);
    });
  }, [countryCounts]);

  const regionFilteredCountries = useMemo(() => {
    if (!selectedRegion) return allCountriesSorted;
    return allCountriesSorted.filter((c) => COUNTRY_TO_REGION[c] === selectedRegion);
  }, [allCountriesSorted, selectedRegion]);

  const filteredTools = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allTools.filter((tool) => {
      const matchesSearch = q
        ? tool.name?.toLowerCase().includes(q) ||
          tool.description?.toLowerCase().includes(q) ||
          tool.category?.toLowerCase().includes(q) ||
          tool.origin?.toLowerCase().includes(q) ||
          (tool.origin && COUNTRY_TO_REGION[tool.origin]?.toLowerCase().includes(q))
        : true;
      const matchesCategory = selectedCategory ? tool.category === selectedCategory : true;
      const matchesAgeGroup = selectedAgeGroup ? tool.ageGroups?.includes(selectedAgeGroup) : true;
      const matchesRegion = selectedRegion
        ? Boolean(tool.origin && COUNTRY_TO_REGION[tool.origin] === selectedRegion)
        : true;
      const matchesOrigin = selectedOrigin ? tool.origin === selectedOrigin : true;
      const matchesSaved = showSavedOnly ? savedToolIds.includes(String(tool.id)) : true;

      return matchesSearch && matchesCategory && matchesAgeGroup && matchesRegion && matchesOrigin && matchesSaved;
    });
  }, [allTools, search, selectedCategory, selectedAgeGroup, selectedRegion, selectedOrigin, showSavedOnly, savedToolIds]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setImportNotice({ type: "error", text: "Please select a valid .csv file." });
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (file.size > MAX_CSV_BYTES) {
      setImportNotice({ type: "error", text: "CSV file exceeds the 2 MB safety limit." });
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const rows = (results.data as any[]).slice(0, MAX_CSV_ROWS);
        const parsedTools: Tool[] = rows.map((row: any, index: number) => {
          const name = String(row["Name"] || row["Tool Name"] || row["tool_name"] || row["name"] || `Tool ${index + 1}`).trim().slice(0, 120);
          const description = String(row["Description"] || row["Desc"] || row["description"] || "Imported tool.").trim().slice(0, 400);
          const category = String(row["Category"] || row["category"] || row["Industry"] || "Imported").trim().slice(0, 80);
          const origin = String(row["Origin"] || row["origin"] || row["Country"] || "").trim().slice(0, 60);
          const ageGroupsStr = String(row["Age Groups"] || row["age_groups"] || "All Ages").slice(0, 100);
          const ageGroups = ageGroupsStr.split(",").map((s: string) => s.trim().slice(0, 30)).filter(Boolean).slice(0, 5);
          const rawUrl = row["URL"] || row["url"] || row["Link"] || row["link"];
          const url = getSafeExternalUrl(rawUrl) || undefined;

          return {
            id: `imported-${index}-${Date.now()}`,
            name,
            description,
            category,
            origin,
            ageGroups: ageGroups.length > 0 ? ageGroups : ["All Ages"],
            url,
          };
        });

        setUploadedTools((prev) => [...prev, ...parsedTools].slice(0, MAX_CSV_ROWS));
        const truncatedMsg =
          results.data.length > MAX_CSV_ROWS ? ` (capped at first ${MAX_CSV_ROWS} rows)` : "";
        setImportNotice({
          type: "success",
          text: `Imported ${parsedTools.length} tools locally from ${file.name}${truncatedMsg}.`,
        });
      },
      error: (error) => {
        console.error("Error parsing CSV:", error);
        setImportNotice({ type: "error", text: "Failed to parse the CSV file. Please verify the file format." });
      },
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const visibleTools = filteredTools.slice(0, visibleCount);
  const hasMore = visibleCount < filteredTools.length;
  const hasActiveFilters = Boolean(
    search.trim() || selectedCategory || selectedAgeGroup || selectedRegion || selectedOrigin || showSavedOnly
  );
  const displayedCategories = showAllCategories
    ? dynamicCategories
    : dynamicCategories.slice(0, INITIAL_CATEGORY_LIMIT);
  const displayedCountries =
    selectedRegion || showAllCountries
      ? regionFilteredCountries
      : regionFilteredCountries.slice(0, INITIAL_COUNTRY_LIMIT);
  const origin = getSiteOrigin();

  const handleResetFilters = () => {
    setSearch("");
    setSelectedCategory(null);
    setSelectedAgeGroup(null);
    setSelectedRegion(null);
    setSelectedOrigin(null);
    setShowSavedOnly(false);
    setVisibleCount(PAGE_SIZE);
    if (
      searchParams.has("q") ||
      searchParams.has("category") ||
      searchParams.has("region") ||
      searchParams.has("origin")
    ) {
      setSearchParams({}, { replace: true });
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <SEO
        title={`Global AI Tools Directory – ${allTools.length}+ AI Tools from ${allCountriesSorted.length}+ Countries | Himexa`}
        description={`Explore ${allTools.length}+ AI models and tools from ${allCountriesSorted.length}+ countries across all ${WORLD_REGIONS.length} world regions—including Nepal, India, USA, China, Japan, Europe, UAE, Africa, and Latin America.`}
        keywords={[
          "Global AI tools directory",
          "AI tools by country",
          "Nepal AI tools",
          "Sovereign AI models",
          "World AI atlas",
          "AI news tools",
          "2026 AI models",
        ]}
        jsonLd={[
          buildBreadcrumbSchema(origin, [
            { name: "Home", path: "/" },
            { name: "AI Tools Directory", path: "/ai-tools" },
          ]),
          {
            "@type": "CollectionPage",
            name: "Himexa Worldwide AI Tools Directory",
            description: `Curated directory of ${allTools.length}+ AI tools and sovereign models from ${allCountriesSorted.length}+ countries across ${dynamicCategories.length} categories.`,
            url: `${origin}/ai-tools`,
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: allTools.length,
              itemListElement: EDUCATION_TOOLS.slice(0, 15).map((t, idx) => ({
                "@type": "ListItem",
                position: idx + 1,
                name: t.name,
                description: t.description,
              })),
            },
          },
        ]}
      />

      <div className="mb-8 text-center max-w-3xl mx-auto space-y-4">
        <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 px-3 py-1">
          Worldwide AI Atlas · {allCountriesSorted.length}+ Countries · {WORLD_REGIONS.length} Regions
        </Badge>
        <h1 className="text-3xl md:text-5xl font-bold tracking-tight">Himexa Global AI Directory</h1>
        <p className="text-lg text-muted-foreground">
          Discover {allTools.length}+ AI tools, national LLMs, and sovereign platforms built across {allCountriesSorted.length}+ countries—from Nepal and South Asia to East Asia, Europe, the Middle East, Africa, and the Americas.
        </p>
      </div>

      {/* Live Global Coverage Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
        <div className="rounded-xl border bg-card p-4 text-center">
          <div className="text-2xl font-bold text-foreground">{allTools.length}+</div>
          <div className="text-xs text-muted-foreground uppercase tracking-wider mt-0.5">Unique AI Tools</div>
        </div>
        <div className="rounded-xl border bg-card p-4 text-center">
          <div className="text-2xl font-bold text-primary">{allCountriesSorted.length}+</div>
          <div className="text-xs text-muted-foreground uppercase tracking-wider mt-0.5">Countries Represented</div>
        </div>
        <div className="rounded-xl border bg-card p-4 text-center">
          <div className="text-2xl font-bold text-foreground">{WORLD_REGIONS.length}</div>
          <div className="text-xs text-muted-foreground uppercase tracking-wider mt-0.5">World Regions</div>
        </div>
        <div className="rounded-xl border bg-card p-4 text-center">
          <div className="text-2xl font-bold text-foreground">{dynamicCategories.length}</div>
          <div className="text-xs text-muted-foreground uppercase tracking-wider mt-0.5">AI Categories</div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto mb-10">
        <div className="bg-primary/5 border rounded-2xl p-6 flex flex-col justify-center">
          <h3 className="font-bold text-xl mb-3 flex items-center">
            <span className="bg-primary text-primary-foreground p-1 rounded-md mr-2">
              <ExternalLink className="w-4 h-4" />
            </span>
            Himexa SaaS Affiliate Partners
          </h3>
          <p className="text-muted-foreground mb-4 flex-1">
            We partner with global AI platforms to bring you the best tools. Using our links helps support the Himexa ecosystem at no extra cost to you.
          </p>
          <Link
            to="/ai-marketplace"
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-8 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 w-fit"
          >
            Explore Partner Offers
          </Link>
        </div>

        <div className="bg-muted/30 border rounded-2xl p-6">
          <h3 className="font-bold text-xl mb-3">Sovereign &amp; Local AI Coverage</h3>
          <p className="text-sm text-muted-foreground mb-3">
            <strong>Every Region Included:</strong> Filter by continent or country to explore flagship national LLMs and AI labs—from Nepal&apos;s Fusemachines &amp; NepBERTa and India&apos;s Sarvam/Bhashini to Japan&apos;s Sakana AI, France&apos;s Mistral, UAE&apos;s Jais/Falcon, South Africa&apos;s Lelapa AI, and Brazil&apos;s Maritaca.
          </p>
          <p className="text-sm text-muted-foreground">
            <strong>Human-in-the-Loop:</strong> Always verify AI outputs with local cultural, legal, and domain expertise.
          </p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6 mb-8 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder={`Search ${allTools.length} AI tools by name, country (e.g. Nepal, Japan, Brazil), or capability...`}
            className="pl-9 bg-background shadow-sm border-muted h-12 text-base md:text-lg rounded-xl"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
          />
        </div>
        <div className="shrink-0 flex items-center gap-2">
          <input
            type="file"
            accept=".csv"
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileUpload}
          />
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            className="h-12 px-6 rounded-xl border-dashed border-2 hover:bg-muted/50"
          >
            <Upload className="w-4 h-4 mr-2" />
            Import CSV
          </Button>
        </div>
      </div>

      {importNotice && (
        <div
          className={`mb-6 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            importNotice.type === "success"
              ? "border-green-500/30 bg-green-500/10 text-green-700 dark:text-green-400"
              : "border-destructive/30 bg-destructive/10 text-destructive"
          }`}
        >
          {importNotice.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{importNotice.text}</span>
        </div>
      )}

      {/* World Region Filter */}
      <div className="flex gap-2 flex-wrap mb-4 pb-4 border-b items-center">
        <span className="text-sm font-medium text-muted-foreground flex items-center mr-2">
          <Globe className="w-4 h-4 mr-1.5 text-primary" /> World Regions:
        </span>
        <Badge
          variant={selectedRegion === null ? "default" : "outline"}
          className="cursor-pointer text-sm py-1"
          onClick={() => {
            setSelectedRegion(null);
            setSelectedOrigin(null);
            setVisibleCount(PAGE_SIZE);
          }}
        >
          All World ({allCountriesSorted.length} Countries)
        </Badge>
        {WORLD_REGIONS.map((region) => (
          <Badge
            key={region}
            variant={selectedRegion === region ? "default" : "outline"}
            className="cursor-pointer text-sm py-1"
            onClick={() => {
              const next = region === selectedRegion ? null : region;
              setSelectedRegion(next);
              setSelectedOrigin(null);
              setVisibleCount(PAGE_SIZE);
            }}
          >
            {region}
          </Badge>
        ))}
      </div>

      {/* Country Filter */}
      <div className="flex gap-2 flex-wrap mb-4 pb-4 border-b items-center">
        <span className="text-sm font-medium text-muted-foreground flex items-center mr-2">
          <MapPin className="w-4 h-4 mr-1" /> Countries ({regionFilteredCountries.length}):
        </span>
        <Badge
          variant={selectedOrigin === null ? "default" : "outline"}
          className="cursor-pointer text-sm py-1"
          onClick={() => {
            setSelectedOrigin(null);
            setVisibleCount(PAGE_SIZE);
          }}
        >
          {selectedRegion ? `All ${selectedRegion}` : "All Countries"}
        </Badge>
        {displayedCountries.map((country) => (
          <Badge
            key={country}
            variant={selectedOrigin === country ? "default" : "outline"}
            className="cursor-pointer text-sm py-1"
            onClick={() => {
              setSelectedOrigin(country === selectedOrigin ? null : country);
              setVisibleCount(PAGE_SIZE);
            }}
          >
            {country} ({countryCounts.get(country)})
          </Badge>
        ))}
        {!selectedRegion && regionFilteredCountries.length > INITIAL_COUNTRY_LIMIT && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowAllCountries((prev) => !prev)}
            className="h-7 text-xs text-primary"
          >
            {showAllCountries ? (
              <>
                Show Fewer Countries <ChevronUp className="w-3.5 h-3.5 ml-1" />
              </>
            ) : (
              <>
                +{regionFilteredCountries.length - INITIAL_COUNTRY_LIMIT} More Countries{" "}
                <ChevronDown className="w-3.5 h-3.5 ml-1" />
              </>
            )}
          </Button>
        )}
      </div>

      {/* Categories Filter */}
      <div className="flex gap-2 flex-wrap mb-4 pb-4 border-b items-center">
        <span className="text-sm font-medium text-muted-foreground flex items-center mr-2">
          Categories ({dynamicCategories.length}):
        </span>
        <Badge
          variant={selectedCategory === null ? "default" : "outline"}
          className="cursor-pointer text-sm py-1"
          onClick={() => {
            setSelectedCategory(null);
            setVisibleCount(PAGE_SIZE);
          }}
        >
          All
        </Badge>
        {displayedCategories.map((cat) => (
          <Badge
            key={cat}
            variant={selectedCategory === cat ? "default" : "outline"}
            className="cursor-pointer text-sm py-1"
            onClick={() => {
              setSelectedCategory(cat === selectedCategory ? null : cat);
              setVisibleCount(PAGE_SIZE);
            }}
          >
            {cat}
          </Badge>
        ))}
        {dynamicCategories.length > INITIAL_CATEGORY_LIMIT && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowAllCategories((prev) => !prev)}
            className="h-7 text-xs text-primary"
          >
            {showAllCategories ? (
              <>
                Show Less <ChevronUp className="w-3.5 h-3.5 ml-1" />
              </>
            ) : (
              <>
                +{dynamicCategories.length - INITIAL_CATEGORY_LIMIT} More Categories{" "}
                <ChevronDown className="w-3.5 h-3.5 ml-1" />
              </>
            )}
          </Button>
        )}
      </div>

      {/* Age Groups Filter */}
      <div className="flex gap-2 flex-wrap mb-8 pb-4 border-b">
        <span className="text-sm font-medium text-muted-foreground flex items-center mr-2">Age Groups:</span>
        <Badge
          variant={selectedAgeGroup === null ? "default" : "outline"}
          className="cursor-pointer text-sm py-1"
          onClick={() => {
            setSelectedAgeGroup(null);
            setVisibleCount(PAGE_SIZE);
          }}
        >
          All Ages
        </Badge>
        {TOOL_AGE_CATEGORIES.map((age) => (
          <Badge
            key={age}
            variant={selectedAgeGroup === age ? "default" : "outline"}
            className="cursor-pointer text-sm py-1"
            onClick={() => {
              setSelectedAgeGroup(age === selectedAgeGroup ? null : age);
              setVisibleCount(PAGE_SIZE);
            }}
          >
            {age}
          </Badge>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground mb-4">
        <span>
          Showing {visibleTools.length} of {filteredTools.length} tools
          {selectedOrigin ? ` in ${selectedOrigin}` : selectedRegion ? ` in ${selectedRegion}` : ""}
          {showSavedOnly ? " (Saved Bookmarks)" : ""}
        </span>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant={showSavedOnly ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setShowSavedOnly((prev) => !prev);
              setVisibleCount(PAGE_SIZE);
            }}
            className="h-8 text-xs rounded-full"
          >
            <Bookmark className={`w-3.5 h-3.5 mr-1.5 ${showSavedOnly ? "fill-current" : ""}`} />
            Saved ({savedToolIds.length})
          </Button>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={handleResetFilters} className="h-8 text-xs">
              <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Reset Filters
            </Button>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleTools.length > 0 ? (
          visibleTools.map((tool) => {
            const isSaved = savedToolIds.includes(String(tool.id));
            return (
            <div key={tool.id}>
              <Card className="flex flex-col h-full overflow-hidden border-border/50 shadow-sm transition-all hover:shadow-md hover:border-primary/40 group">
                <CardHeader className="bg-muted/10 border-b pb-4 pt-5">
                  <div className="space-y-2">
                    <div className="flex justify-between items-start gap-2">
                      <CardTitle className="text-xl leading-tight">{tool.name}</CardTitle>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleSaveTool(String(tool.id))}
                          aria-label={isSaved ? `Remove ${tool.name} from saved tools` : `Save ${tool.name}`}
                          title={isSaved ? "Saved locally" : "Bookmark tool (no login needed)"}
                          className={`p-1.5 rounded-full border transition-colors ${
                            isSaved
                              ? "bg-primary text-primary-foreground border-primary"
                              : "bg-background text-muted-foreground hover:text-primary hover:border-primary/40"
                          }`}
                        >
                          <Bookmark className={`w-3.5 h-3.5 ${isSaved ? "fill-current" : ""}`} />
                        </button>
                        <span className="text-xs font-mono text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                          #{tool.id}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2 flex-wrap mt-2">
                      <Badge variant="secondary" className="font-normal text-xs">
                        {tool.category}
                      </Badge>
                      {tool.origin && (
                        <Badge variant="outline" className="font-medium text-xs bg-primary/5 text-primary border-primary/20">
                          {tool.origin}
                        </Badge>
                      )}
                      {tool.ageGroups?.map((age) => (
                        <Badge key={age} variant="outline" className="font-normal text-xs text-muted-foreground">
                          {age}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-5 flex-1">
                  <p className="text-card-foreground leading-relaxed">{tool.description}</p>
                </CardContent>
                <CardFooter className="p-4 pt-0">
                  <div className="w-full flex justify-end">
                    {(() => {
                      const safeUrl = getSafeExternalUrl(tool.url);
                      return (
                        <a
                          href={safeUrl || `https://www.google.com/search?q=${encodeURIComponent(tool.name + " AI")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center text-sm text-primary hover:underline"
                        >
                          {safeUrl ? "Visit Tool" : "Search Tool"} <ExternalLink className="w-3 h-3 ml-1" />
                        </a>
                      );
                    })()}
                  </div>
                </CardFooter>
              </Card>
            </div>
            );
          })
        ) : (
          <div className="col-span-1 md:col-span-2 lg:col-span-3 text-center py-20 text-muted-foreground">
            No tools found matching your criteria. Try adjusting your search or resetting filters.
          </div>
        )}
      </div>

      {hasMore && (
        <div className="mt-10 flex justify-center">
          <Button
            variant="outline"
            size="lg"
            onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
            className="rounded-full px-8"
          >
            Load More Tools ({filteredTools.length - visibleCount} remaining)
          </Button>
        </div>
      )}

      <div className="mt-16 text-center text-sm text-muted-foreground">
        &copy; 2026 Himexa Global AI Ecosystem | Curated Across {allCountriesSorted.length}+ Countries
      </div>
    </div>
  );
}
