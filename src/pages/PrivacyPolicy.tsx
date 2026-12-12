import { ShieldCheck, Lock, Database, Globe, Mail } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { SEO, buildBreadcrumbSchema, getSiteOrigin } from "../components/SEO";

export function PrivacyPolicy() {
  const origin = getSiteOrigin();

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-8">
      <SEO
        title="Privacy Policy | Himexa Open-Source AI Platform"
        description="Learn how Himexa protects visitor privacy with zero ad tracking, optional Firebase Google Sign-In, local browser bookmarks, and official educational sources."
        keywords={["Himexa privacy policy", "open source AI privacy", "no tracking AI directory"]}
        jsonLd={[
          buildBreadcrumbSchema(origin, [
            { name: "Home", path: "/" },
            { name: "Privacy Policy", path: "/privacy-policy" },
          ]),
        ]}
      />

      <div className="space-y-3 border-b pb-6">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
          <ShieldCheck className="w-3.5 h-3.5" /> Public Transparency &amp; Open-Source Privacy
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Privacy Policy</h1>
        <p className="text-sm text-muted-foreground">
          Last updated: December 2026 · Applies to all public visitors and signed-in users of Himexa.
        </p>
      </div>

      <div className="grid gap-5">
        <Card>
          <CardContent className="p-6 space-y-3">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Lock className="w-4 h-4 text-primary" /> 1. Zero Ads &amp; Zero Tracking for Public Browsing
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              You can browse all 1,084+ AI tools, 10 industry playbooks, prompt blueprints, official RSS AI news, spaced-repetition flashcards, and the Official Education Search engine without creating an account. Himexa does not sell personal data, run third-party advertising trackers, or build behavioral ad profiles.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-3">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Database className="w-4 h-4 text-primary" /> 2. Local Storage &amp; Optional Account Data
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Preferences such as your Dark/Light theme, bookmarked AI tools, and RSS cache are stored strictly in your own browser (`localStorage` / `sessionStorage`) and never leave your device. If you voluntarily choose to sign in with Google via Firebase Authentication, we store only your account UID, display name/email provided by Google, and items you save in your personal workspace in Cloud Firestore.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-3">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Globe className="w-4 h-4 text-primary" /> 3. AI Copilot &amp; Official Search Queries
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Messages sent to the AI Copilot or Official Education Search are processed server-side through official academic APIs (U.S. Dept. of Education ERIC, Cornell arXiv, Crossref, DOAJ, Open Library, Wikimedia) and Google Gemini to generate educational responses. Please do not submit passwords, financial account numbers, or sensitive personal information into public AI prompts.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-3">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Mail className="w-4 h-4 text-primary" /> 4. Data Deletion &amp; Contact
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              You may clear local bookmarks and preferences anytime in your browser settings. Signed-in users can log out at any time or request full deletion of their workspace records by contacting the project maintainers through the Himexa Community or GitHub repository.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
