import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export interface SEOProps {
  title: string;
  description: string;
  keywords?: string[];
  type?: "website" | "article";
  noindex?: boolean;
  canonicalPath?: string;
  jsonLd?: Record<string, any> | Array<Record<string, any>>;
}

export const SITE_NAME = "Himexa";
export const DEFAULT_LOCALE = "en_NP";

export const PUBLIC_SUBDOMAIN_URL =
  "https://ais-pre-43qyb5wlguj7e7bbm6k5hn-15290300820.asia-southeast1.run.app";

export function getSiteOrigin(): string {
  if (typeof window !== "undefined" && window.location?.origin) {
    const origin = window.location.origin;
    if (origin.startsWith("http://localhost") || origin.startsWith("http://127.0.0.1")) {
      return PUBLIC_SUBDOMAIN_URL;
    }
    return origin;
  }
  return PUBLIC_SUBDOMAIN_URL;
}

export function buildOrganizationSchema(origin: string) {
  return {
    "@type": ["EducationalOrganization", "LocalBusiness"],
    "@id": `${origin}/#organization`,
    name: "Himexa",
    alternateName: "Himexa AI Ecosystem",
    url: origin,
    logo: `${origin}/favicon.svg`,
    image: `${origin}/og-image.jpg`,
    description:
      "Nepal's AI ecosystem platform offering structured bilingual AI courses, 1,080+ AI tools from 65+ countries, industry playbooks, a prompt library, digital creator marketplace, and a Gemini-powered AI copilot.",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Kathmandu",
      addressRegion: "Bagmati Province",
      addressCountry: "NP",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 27.7172,
      longitude: 85.324,
    },
    areaServed: [
      { "@type": "Country", name: "Nepal" },
      { "@type": "City", name: "Kathmandu" },
      { "@type": "City", name: "Pokhara" },
      { "@type": "City", name: "Lalitpur" },
      { "@type": "City", name: "Bhaktapur" },
      { "@type": "Place", name: "South Asia" },
    ],
    founder: [
      { "@type": "Person", name: "Rabin Paudel", jobTitle: "Founder & CEO" },
      { "@type": "Person", name: "Dipak Paneru", jobTitle: "Co-Founder & Growth Head" },
    ],
    currenciesAccepted: "NPR, USD",
    paymentAccepted: "eSewa, Khalti, Fonepay, Bank Transfer",
    priceRange: "Free - NPR 4,999",
    availableLanguage: ["English", "Nepali"],
    knowsAbout: [
      "Artificial Intelligence",
      "Generative AI",
      "Prompt Engineering",
      "AI Tools Directory",
      "SME Workflow Automation",
      "AI Education in Nepal",
    ],
  };
}

export function buildWebSiteSchema(origin: string) {
  return {
    "@type": "WebSite",
    "@id": `${origin}/#website`,
    url: origin,
    name: "Himexa",
    description:
      "Nepal's AI Ecosystem Platform with 1,080+ AI tools from 65+ countries, 10 industry guides, prompt library, bilingual courses, creator marketplace, and Gemini AI copilot.",
    publisher: { "@id": `${origin}/#organization` },
    inLanguage: ["en-NP", "en"],
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${origin}/ai-tools?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildBreadcrumbSchema(
  origin: string,
  items: Array<{ name: string; path: string }>
) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${origin}${item.path}`,
    })),
  };
}

function upsertMeta(selector: string, attrs: Record<string, string>) {
  let el = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement("meta");
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([k, v]) => el!.setAttribute(k, v));
}

function upsertLink(selector: string, attrs: Record<string, string>) {
  let el = document.head.querySelector(selector) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement("link");
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([k, v]) => el!.setAttribute(k, v));
}

export function SEO({
  title,
  description,
  keywords,
  type = "website",
  noindex = false,
  canonicalPath,
  jsonLd,
}: SEOProps) {
  const location = useLocation();

  useEffect(() => {
    const origin = getSiteOrigin();
    const pathname = canonicalPath ?? location.pathname;
    const canonicalUrl = `${origin}${pathname}`;
    const imageUrl = `${origin}/og-image.jpg`;

    document.title = title;

    upsertMeta('meta[name="description"]', { name: "description", content: description });
    upsertMeta('meta[name="robots"]', {
      name: "robots",
      content: noindex
        ? "noindex, nofollow"
        : "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
    });

    if (keywords && keywords.length > 0) {
      upsertMeta('meta[name="keywords"]', { name: "keywords", content: keywords.join(", ") });
    }

    // Local SEO Geo meta tags (Kathmandu, Nepal)
    upsertMeta('meta[name="geo.region"]', { name: "geo.region", content: "NP-BA" });
    upsertMeta('meta[name="geo.placename"]', { name: "geo.placename", content: "Kathmandu, Nepal" });
    upsertMeta('meta[name="geo.position"]', { name: "geo.position", content: "27.7172;85.3240" });
    upsertMeta('meta[name="ICBM"]', { name: "ICBM", content: "27.7172, 85.3240" });

    // Canonical & hreflang
    upsertLink('link[rel="canonical"]', { rel: "canonical", href: canonicalUrl });
    upsertLink('link[rel="alternate"][hreflang="en-NP"]', {
      rel: "alternate",
      hreflang: "en-NP",
      href: canonicalUrl,
    });
    upsertLink('link[rel="alternate"][hreflang="en"]', {
      rel: "alternate",
      hreflang: "en",
      href: canonicalUrl,
    });
    upsertLink('link[rel="alternate"][hreflang="x-default"]', {
      rel: "alternate",
      hreflang: "x-default",
      href: canonicalUrl,
    });

    // OpenGraph
    upsertMeta('meta[property="og:type"]', { property: "og:type", content: type });
    upsertMeta('meta[property="og:site_name"]', { property: "og:site_name", content: SITE_NAME });
    upsertMeta('meta[property="og:locale"]', { property: "og:locale", content: DEFAULT_LOCALE });
    upsertMeta('meta[property="og:title"]', { property: "og:title", content: title });
    upsertMeta('meta[property="og:description"]', { property: "og:description", content: description });
    upsertMeta('meta[property="og:url"]', { property: "og:url", content: canonicalUrl });
    upsertMeta('meta[property="og:image"]', { property: "og:image", content: imageUrl });
    upsertMeta('meta[property="og:image:type"]', { property: "og:image:type", content: "image/jpeg" });
    upsertMeta('meta[property="og:image:alt"]', { property: "og:image:alt", content: title });

    // Twitter / X Card
    upsertMeta('meta[name="twitter:card"]', { name: "twitter:card", content: "summary_large_image" });
    upsertMeta('meta[name="twitter:url"]', { name: "twitter:url", content: canonicalUrl });
    upsertMeta('meta[name="twitter:title"]', { name: "twitter:title", content: title });
    upsertMeta('meta[name="twitter:description"]', { name: "twitter:description", content: description });
    upsertMeta('meta[name="twitter:image"]', { name: "twitter:image", content: imageUrl });

    // Dynamic JSON-LD graph (replace SSR baseline once client route graph mounts)
    const ssrScript = document.getElementById("himexa-ssr-jsonld");
    if (ssrScript) {
      ssrScript.remove();
    }
    const scriptId = "himexa-route-jsonld";
    const existingScript = document.getElementById(scriptId);
    if (existingScript) {
      existingScript.remove();
    }

    const baseGraph: Array<Record<string, any>> = [
      buildOrganizationSchema(origin),
      buildWebSiteSchema(origin),
    ];
    if (jsonLd) {
      if (Array.isArray(jsonLd)) {
        baseGraph.push(...jsonLd);
      } else {
        baseGraph.push(jsonLd);
      }
    }

    const script = document.createElement("script");
    script.id = scriptId;
    script.type = "application/ld+json";
    script.text = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": baseGraph,
    });
    document.head.appendChild(script);

    return () => {
      const node = document.getElementById(scriptId);
      if (node) node.remove();
    };
  }, [title, description, keywords?.join(","), type, noindex, canonicalPath, location.pathname, JSON.stringify(jsonLd)]);

  return null;
}
