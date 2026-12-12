import { FileText, CheckCircle2, Layers, Zap, Shield, Laptop, BookOpen } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { srsContent } from '../data/srs-content';
import { EDUCATION_TOOLS } from '../data/educationTools';
import { SEO, buildBreadcrumbSchema, getSiteOrigin } from '../components/SEO';

export function PRD() {
  const origin = getSiteOrigin();
  const prdJsonLd = [
    buildBreadcrumbSchema(origin, [
      { name: "Home", path: "/" },
      { name: "PRD & SRS Documentation", path: "/product-blueprint" },
    ]),
    {
      "@type": "TechArticle",
      headline: "Himexa Software Requirements Specification & Phase 1 MVP Brief",
      description: `Architecture, functional requirements, Nepal market indicators, and Phase 1 MVP investor brief for Himexa (${EDUCATION_TOOLS.length} curated AI tools).`,
      author: { "@id": `${origin}/#organization` },
      publisher: { "@id": `${origin}/#organization` },
      inLanguage: "en-NP",
    },
  ];

  return (
    <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
      <SEO
        title="Himexa SRS, Architecture & Investor Brief | Docs"
        description="Explore Himexa's Software Requirements Specification, Phase 1 MVP investor brief, Nepal AI market metrics, and production architecture."
        type="article"
        keywords={[
          "Himexa SRS",
          "Himexa investor brief",
          "Nepal AI startup architecture",
          "Digital Nepal Framework AI",
        ]}
        jsonLd={prdJsonLd}
      />
      <div className="mb-10 text-center space-y-4">
        <Badge variant="outline" className="px-3 py-1 mb-2 text-sm">Documentation</Badge>
        <h1 className="text-3xl md:text-5xl font-bold tracking-tight">Software Requirements Specification</h1>
        <p className="text-lg text-muted-foreground">
          Project: Himexa (Version 1.0)
        </p>
      </div>

      <div className="space-y-8">
        <section>
          <div className="flex items-center gap-2 mb-4 text-primary">
            <FileText className="w-6 h-6" />
            <h2 className="text-2xl font-bold text-foreground">1. Introduction & Vision</h2>
          </div>
          <Card>
            <CardContent className="p-6 space-y-4 text-muted-foreground leading-relaxed">
              <div>
                <h3 className="font-semibold text-foreground mb-1">1.1 Purpose</h3>
                <p>The purpose of this document is to define the software requirements for "Nepal's AI Enablement Platform". This platform is designed to democratize AI tooling and knowledge by providing an accessible, organized repository of prompts, specialized tools, industry-specific use-cases, and fundamental learning modules in a mobile-first, vernacular-driven approach.</p>
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">1.2 Target Audience & Market</h3>
                <p>The primary users are Nepali students, business professionals, non-technical adults, and SMEs (which make up over 90% of Nepali firms). This specifically targets the ~11-12 million digitally literate individuals in Nepal, combating the 26.1% university graduate unemployment rate by upskilling working professionals (bankers, marketers, etc.) via accessible vernacular courses and chat assistants.</p>
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">1.3 Scope</h3>
                <p>The system encompasses an industry explorer, a prompt library, a directory of {EDUCATION_TOOLS.length}+ curated AI tools, a foundational learning module ("Learn AI"), and an integrated AI assistant powered by the Google Gemini API with Real-Time Search capabilities. The platform uses a "Learn -{'>'} Build -{'>'} Subscribe" flow designed for mass-market upskilling and SME automation.</p>
              </div>
            </CardContent>
          </Card>
        </section>

        <section>
          <div className="flex items-center gap-2 mb-4 text-primary">
            <Layers className="w-6 h-6" />
            <h2 className="text-2xl font-bold text-foreground">2. Functional Requirements</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">2.1 Industry Explorer</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-2">
                <p><CheckCircle2 className="inline w-4 h-4 text-green-500 mr-1"/> Users can browse pre-defined industries.</p>
                <p><CheckCircle2 className="inline w-4 h-4 text-green-500 mr-1"/> The system displays specialized AI use-cases for each industry.</p>
                <p><CheckCircle2 className="inline w-4 h-4 text-green-500 mr-1"/> Users can access tailored prompts specific to a selected use case.</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">2.2 Educational Tools Directory</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-2">
                <p><CheckCircle2 className="inline w-4 h-4 text-green-500 mr-1"/> Directory consisting of {EDUCATION_TOOLS.length} curated AI tools.</p>
                <p><CheckCircle2 className="inline w-4 h-4 text-green-500 mr-1"/> Users can filter tools by categories and target age groups (K-12, Higher Ed).</p>
                <p><CheckCircle2 className="inline w-4 h-4 text-green-500 mr-1"/> Live text search over tool names and descriptions.</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">2.3 Prompt Library</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-2">
                <p><CheckCircle2 className="inline w-4 h-4 text-green-500 mr-1"/> Comprehensive list of high-quality AI prompts.</p>
                <p><CheckCircle2 className="inline w-4 h-4 text-green-500 mr-1"/> Ability to easily copy prompts to the clipboard.</p>
                <p><CheckCircle2 className="inline w-4 h-4 text-green-500 mr-1"/> Categorized by tasks (e.g., writing, analysis, marketing).</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">2.4 Dedicated Chat Application</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-2">
                <p><CheckCircle2 className="inline w-4 h-4 text-green-500 mr-1"/> Full-screen conversational UI with real-time markdown streaming.</p>
                <p><CheckCircle2 className="inline w-4 h-4 text-green-500 mr-1"/> Auto-scrolling, clear chat history, and copy message capabilities.</p>
                <p><CheckCircle2 className="inline w-4 h-4 text-green-500 mr-1"/> Real-time web search grounding powered by Google Gemini 2.5 Flash.</p>
                <p><CheckCircle2 className="inline w-4 h-4 text-green-500 mr-1"/> Server-side API proxy with built-in input limits and public rate protection.</p>
              </CardContent>
            </Card>
          </div>
        </section>

        <section>
          <div className="flex items-center gap-2 mb-4 text-primary">
            <Zap className="w-6 h-6" />
            <h2 className="text-2xl font-bold text-foreground">3. Non-Functional Requirements</h2>
          </div>
          <Card>
            <CardContent className="p-6">
              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <div className="flex items-center gap-2 mb-2 font-semibold">
                    <Laptop className="w-5 h-5 text-blue-500" />
                    Usability & Inclusion
                  </div>
                  <p className="text-sm text-muted-foreground">The platform must provide an intuitive, responsive UI built with Tailwind CSS, prioritizing mobile-first access (since Nepal is a mobile-first country). UI must be culturally aligned and accessible in vernacular (Nepali) where applicable.</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-2 font-semibold">
                    <Zap className="w-5 h-5 text-amber-500" />
                    Performance
                  </div>
                  <p className="text-sm text-muted-foreground">The AI assistant must utilize Server-Sent Events (SSE) to stream responses to the client immediately, mitigating cold start latency. High reliability across diverse network conditions.</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-2 font-semibold">
                    <Shield className="w-5 h-5 text-green-500" />
                    Security & Guardrails
                  </div>
                  <p className="text-sm text-muted-foreground">All API integrations (especially the Gemini API key) must be protected using a secure server-side Express runtime. Keys must never be exposed to the client browser.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        <section>
          <div className="flex items-center gap-2 mb-4 text-primary">
            <Layers className="w-6 h-6" />
            <h2 className="text-2xl font-bold text-foreground">4. Market Metrics & Strategic Insights</h2>
          </div>
          <Card>
            <CardContent className="p-6 space-y-4 text-muted-foreground leading-relaxed">
              <div className="grid md:grid-cols-2 gap-6">
                 <div>
                   <h3 className="font-semibold text-foreground mb-1">Key Market Indicators (Nepal 2024-2025)</h3>
                   <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
                      <li>Nepal Internet Users: 16.5 million (55.8%)</li>
                      <li>Mobile-first usage: 96% of internet access via smartphones</li>
                      <li>Youth Unemployment (15-24): 20.82% up from 20.65% in 2023</li>
                      <li>University Graduate Unemployment: 26.1% (ILO data)</li>
                      <li>SMEs: Over 90% of Nepali firms are SMEs</li>
                      <li>Digital Literacy: Only ~31% of Nepalis are considered digitally literate</li>
                   </ul>
                 </div>
                 <div>
                   <h3 className="font-semibold text-foreground mb-1">Current Platform Traction & Moat</h3>
                   <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
                      <li>Distribution Advantage: 400,000+ followers across channels</li>
                      <li>Reach: 2 crore+ monthly views without media spend</li>
                      <li>Learner Base: 10,000+ students taught; 2,500+ active AI learners</li>
                      <li>Financials: Capable of ~NPR 3.1 crore Year-1 conservative projections via subscriptions, SaaS, and B2B workflows.</li>
                   </ul>
                 </div>
              </div>
              <div className="pt-4 border-t border-border mt-4">
                 <h3 className="font-semibold text-foreground mb-1">Alignment with "Digital Nepal Framework 2.0"</h3>
                 <p className="text-sm">The platform directly supports the DNF 2.0's NPR 107.5 billion targeted "Skills" pillar by addressing the critical gap in vernacular AI education and SME automation deployment for Nepal's 84.6% informal workforce.</p>
              </div>
            </CardContent>
          </Card>
        </section>
        
        <section>
          <div className="flex items-center gap-2 mb-4 text-primary">
            <BookOpen className="w-6 h-6" />
            <h2 className="text-2xl font-bold text-foreground">5. Detailed Technical Specifications</h2>
          </div>
          <Card className="overflow-hidden border-border bg-card/50 shadow-sm">
            <CardContent className="p-8">
              <div className="prose prose-blue dark:prose-invert max-w-none 
                prose-h1:text-2xl prose-h1:font-extrabold prose-h1:border-b prose-h1:border-border prose-h1:pb-4 prose-h1:mb-6 prose-h1:text-primary
                prose-h2:text-xl prose-h2:font-bold prose-h2:mt-8 prose-h2:mb-4
                prose-p:text-muted-foreground prose-p:leading-relaxed
                prose-li:text-muted-foreground prose-li:marker:text-primary
                prose-strong:text-foreground prose-strong:font-semibold
                prose-a:text-primary prose-a:no-underline hover:prose-a:underline
                prose-hr:border-border">
                <Markdown remarkPlugins={[remarkGfm]}>{srsContent}</Markdown>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
