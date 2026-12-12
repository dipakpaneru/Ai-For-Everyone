import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PROMPTS, CATEGORIES, INDUSTRIES } from "@/src/data/curatedData";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Copy, CheckCircle2 } from "lucide-react";
import { SEO, buildBreadcrumbSchema, getSiteOrigin } from "../components/SEO";

export function PromptLibrary() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedIndustry, setSelectedIndustry] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const origin = getSiteOrigin();

  const filteredPrompts = PROMPTS.filter((prompt) => {
    const matchesSearch = prompt.text.toLowerCase().includes(search.toLowerCase()) || prompt.title.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory ? prompt.category === selectedCategory : true;
    const matchesIndustry = selectedIndustry ? prompt.industry === selectedIndustry : true;
    return matchesSearch && matchesCategory && matchesIndustry;
  });

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const promptJsonLd = [
    buildBreadcrumbSchema(origin, [
      { name: "Home", path: "/" },
      { name: "Prompt Library", path: "/ai-prompts" },
    ]),
    {
      "@type": "CollectionPage",
      name: "Himexa AI Prompt Library",
      description: `Curated collection of ${PROMPTS.length} production-ready AI prompts spanning ${INDUSTRIES.length} industries.`,
      url: `${origin}/ai-prompts`,
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: PROMPTS.length,
        itemListElement: PROMPTS.map((p, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: p.title,
          description: p.text,
        })),
      },
    },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <SEO
        title="AI Prompt Library for 10+ Industries | Himexa"
        description="Copy-ready AI prompts for education, healthcare, finance, software, marketing, e-commerce, tourism, and agriculture in Nepal and South Asia."
        keywords={[
          "AI prompt library",
          "ChatGPT prompts Nepal",
          "Gemini prompts",
          "Business AI prompts",
          "Marketing prompts",
          "Education AI prompts",
        ]}
        jsonLd={promptJsonLd}
      />
      <div className="mb-10 text-center max-w-2xl mx-auto space-y-4">
        <h1 className="text-3xl md:text-5xl font-bold tracking-tight">Prompt Library</h1>
        <p className="text-lg text-muted-foreground">
          A curated collection of the best AI prompts across categories and industries. Click the copy icon to use them.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-6 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search prompts..." 
            className="pl-9 bg-background shadow-sm border-muted"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <div className="flex flex-wrap gap-2 items-center">
          <Badge 
            variant={selectedIndustry === null ? "default" : "outline"}
            className="cursor-pointer"
            onClick={() => setSelectedIndustry(null)}
          >
            All Industries
          </Badge>
          {INDUSTRIES.map(ind => (
            <Badge 
              key={ind.id}
              variant={selectedIndustry === ind.id ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => setSelectedIndustry(ind.id === selectedIndustry ? null : ind.id)}
            >
              {ind.name}
            </Badge>
          ))}
        </div>
      </div>

      <div className="flex gap-2 flex-wrap mb-8 pb-4 border-b">
        <span className="text-sm font-medium text-muted-foreground flex items-center mr-2">Categories:</span>
        <Badge 
          variant={selectedCategory === null ? "secondary" : "ghost"}
          className="cursor-pointer"
          onClick={() => setSelectedCategory(null)}
        >
          All
        </Badge>
        {CATEGORIES.map(cat => (
          <Badge 
            key={cat}
            variant={selectedCategory === cat ? "secondary" : "ghost"}
            className="cursor-pointer"
            onClick={() => setSelectedCategory(cat === selectedCategory ? null : cat)}
          >
            {cat}
          </Badge>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {filteredPrompts.length > 0 ? filteredPrompts.map((prompt) => {
          const industry = INDUSTRIES.find(i => i.id === prompt.industry);
          return (
            <Card key={prompt.id} className="flex flex-col overflow-hidden border-border/50 shadow-sm transition-all hover:shadow-md">
              <CardHeader className="bg-muted/30 border-b pb-4 pt-4 flex flex-row items-center justify-between">
                <div className="space-y-1.5">
                  <CardTitle className="text-lg">{prompt.title}</CardTitle>
                  <div className="flex gap-2">
                    <Badge variant="outline" className="font-normal text-[10px]">{prompt.category}</Badge>
                    <Badge variant="secondary" className="font-normal text-[10px] bg-primary/10 text-primary hover:bg-primary/20">{industry?.name || prompt.industry}</Badge>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => handleCopy(prompt.id, prompt.text)}
                  className="shrink-0 group"
                >
                  {copiedId === prompt.id ? <CheckCircle2 className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />}
                </Button>
              </CardHeader>
              <CardContent className="p-5 flex-1 bg-card/50 font-mono text-sm leading-relaxed text-card-foreground">
                {prompt.text}
              </CardContent>
            </Card>
          );
        }) : (
          <div className="col-span-1 md:col-span-2 text-center py-20 text-muted-foreground flex flex-col items-center justify-center space-y-4">
            <p>No prompts found matching your criteria.</p>
            <Button 
              variant="default"
              onClick={() => {
                navigate(`/?message=${encodeURIComponent(`I need a prompt for: ${search}`)}`);
              }}
            >
              Ask AI to generate a prompt instead
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
