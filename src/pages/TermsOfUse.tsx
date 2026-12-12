import { FileText, Scale, ShieldAlert, BookOpen } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { SEO, buildBreadcrumbSchema, getSiteOrigin } from "../components/SEO";

export function TermsOfUse() {
  const origin = getSiteOrigin();

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-8">
      <SEO
        title="Terms of Use & Open-Source License | Himexa"
        description="Public Terms of Use, educational disclaimer, official source attribution, and Apache 2.0 open-source license terms for Himexa."
        keywords={["Himexa terms of use", "open source Apache 2.0", "AI education disclaimer"]}
        jsonLd={[
          buildBreadcrumbSchema(origin, [
            { name: "Home", path: "/" },
            { name: "Terms of Use", path: "/terms-of-use" },
          ]),
        ]}
      />

      <div className="space-y-3 border-b pb-6">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
          <Scale className="w-3.5 h-3.5" /> Open-Source Apache 2.0 · Public Use Guidelines
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Terms of Use</h1>
        <p className="text-sm text-muted-foreground">
          Last updated: December 2026 · By using Himexa, you agree to these simple public guidelines.
        </p>
      </div>

      <div className="grid gap-5">
        <Card>
          <CardContent className="p-6 space-y-3">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-primary" /> 1. Open-Source &amp; Educational Purpose
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Himexa is released as an open-source educational ecosystem under the Apache License 2.0. All directory listings, official RSS news feeds, and Official Education Search results link directly to their respective original publishers, universities, and government repositories. Trademarks and copyrights for third-party tools and papers belong to their respective owners.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-3">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-primary" /> 2. AI-Generated Summaries Disclaimer
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              AI Copilot answers and AI Education Overviews are provided strictly for learning and informational assistance. While grounded in verified official academic sources, AI outputs may occasionally omit nuance or contain errors—always verify critical academic, medical, legal, or financial decisions against the linked official source documents.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-3">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" /> 3. Fair Public Use &amp; Rate Limits
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              To keep Himexa free and reliable for everyone, public AI chat endpoints apply fair per-visitor and global rate limits. Automated scraping, abuse, denial-of-service attempts, or bypassing origin/rate protections are strictly prohibited.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
