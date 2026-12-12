import { useParams, Link } from "react-router-dom";
import { INDUSTRIES, PROMPTS } from "@/src/data/curatedData";
import { AIHelper } from "@/components/AIHelper";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowLeft, Copy, CheckCircle2, ChevronRight, MapPin, HelpCircle } from "lucide-react";
import { useState } from "react";
import { SEO, buildBreadcrumbSchema, getSiteOrigin } from "@/src/components/SEO";

export function IndustryDetail() {
  const { id } = useParams<{ id: string }>();
  const industry = INDUSTRIES.find((i) => i.id === id);
  const relatedPrompts = PROMPTS.filter((p) => p.industry === id);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const origin = getSiteOrigin();

  if (!industry) {
    return (
      <div className="text-center py-20">
        <SEO
          title="Industry Not Found | Himexa"
          description="The requested industry guide could not be found. Browse all 10 AI industry playbooks on Himexa."
          noindex
        />
        <h1 className="text-2xl font-bold mb-4">Industry not found</h1>
        <Link to="/ai-industries" className={buttonVariants()}>Back to Industries</Link>
      </div>
    );
  }

  const handleCopy = (promptId: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(promptId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto grid lg:grid-cols-3 gap-10">
      <SEO
        title={industry.seoTitle}
        description={industry.seoDescription}
        keywords={industry.keywords}
        type="article"
        jsonLd={[
          buildBreadcrumbSchema(origin, [
            { name: "Home", path: "/" },
            { name: "Industries", path: "/ai-industries" },
            { name: industry.name, path: `/ai-industries/${industry.id}` },
          ]),
          {
            "@type": "Article",
            headline: industry.seoTitle,
            description: industry.seoDescription,
            author: { "@id": `${origin}/#organization` },
            publisher: { "@id": `${origin}/#organization` },
            mainEntityOfPage: `${origin}/ai-industries/${industry.id}`,
          },
          ...(industry.faqs.length > 0
            ? [
                {
                  "@type": "FAQPage",
                  mainEntity: industry.faqs.map((faq) => ({
                    "@type": "Question",
                    name: faq.question,
                    acceptedAnswer: {
                      "@type": "Answer",
                      text: faq.answer,
                    },
                  })),
                },
              ]
            : []),
        ]}
      />

      <div className="lg:col-span-2 space-y-10">
        <div>
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted-foreground mb-4">
            <Link to="/" className="hover:text-foreground">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to="/ai-industries" className="hover:text-foreground">Industries</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-foreground font-medium">{industry.name}</span>
          </nav>

          <Link to="/ai-industries" className={cn(buttonVariants({ variant: "ghost" }), "mb-4 -ml-4 text-muted-foreground")}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Industries
          </Link>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">{industry.name}</h1>
          <p className="text-lg text-muted-foreground mb-4">{industry.description}</p>
          <div className="inline-flex items-start gap-2 rounded-xl border bg-primary/5 px-4 py-3 text-sm text-foreground">
            <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <span>{industry.localContext}</span>
          </div>
        </div>

        <section>
          <h2 className="text-2xl font-bold mb-6">Common Use Cases</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {industry.useCases.map((useCase, idx) => (
              <Card key={idx} className="bg-card">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">{useCase.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{useCase.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Top Prompts for {industry.name}</h2>
            <Link to="/ai-prompts" className={buttonVariants({ variant: "outline", size: "sm" })}>View all</Link>
          </div>
          
          <div className="space-y-4">
            {relatedPrompts.length > 0 ? relatedPrompts.map((prompt) => (
              <Card key={prompt.id} className="overflow-hidden border-border/50 shadow-sm">
                <CardHeader className="bg-muted/30 border-b pb-4 pt-4 flex flex-row items-center justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-base">{prompt.title}</CardTitle>
                    <Badge variant="secondary" className="font-normal text-xs">{prompt.category}</Badge>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    aria-label={`Copy ${prompt.title} prompt`}
                    onClick={() => handleCopy(prompt.id, prompt.text)}
                    className="shrink-0"
                  >
                    {copiedId === prompt.id ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </CardHeader>
                <CardContent className="p-4 bg-card/50 font-mono text-sm leading-relaxed text-card-foreground whitespace-pre-line">
                  {prompt.text}
                </CardContent>
              </Card>
            )) : (
              <p className="text-muted-foreground italic">No specific prompts curated for this industry yet. Ask the AI consultant!</p>
            )}
          </div>
        </section>

        {industry.faqs.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold mb-4">{industry.name} AI FAQs</h2>
            <div className="space-y-3">
              {industry.faqs.map((faq, idx) => (
                <Card key={idx} className="bg-card">
                  <CardContent className="p-5 space-y-1.5">
                    <h3 className="font-semibold text-base flex items-start gap-2">
                      <HelpCircle className="w-4 h-4 text-primary shrink-0 mt-1" />
                      <span>{faq.question}</span>
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed pl-6">
                      {faq.answer}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}
      </div>

      <div className="lg:col-span-1">
        <div className="sticky top-24">
          <h2 className="font-semibold mb-4 text-lg">Ask the {industry.name} AI Expert</h2>
          <AIHelper industry={industry.name} />
        </div>
      </div>
    </div>
  );
}
