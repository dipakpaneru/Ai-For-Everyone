# Himexa — Open-Source AI Ecosystem, Official Education Search & Global AI Tools Hub

**Himexa** is a full-stack, open-source AI ecosystem and educational discovery platform built for learners, students, educators, developers, creators, and SMEs in Nepal, South Asia, and worldwide.

It brings together **1,084+ curated AI tools across 67+ countries**, an **Official Education & Google Search Engine**, a **streaming AI Copilot**, **official auto-updated AI news via RSS**, **10 industry playbooks**, **bilingual learning tracks**, **spaced-repetition flashcards**, and a **digital asset marketplace**—engineered from the ground up for **security**, **technical & AI SEO**, and **free-tier scale-to-zero hosting**.

---

## Core Features

### 1. Google & Official Education Search (`/education-search`)
- **100% Official Data Sources**: Searches live academic and institutional APIs in parallel with zero extra API keys required:
  - **ERIC (`.gov`)** — U.S. Department of Education research, lesson plans, and peer-reviewed education papers
  - **arXiv** — Cornell University open-access STEM, AI, Computer Science, Physics, and Economics archive
  - **Crossref DOI** — Peer-reviewed academic publisher registry (Nature, Springer, Elsevier, IEEE, Oxford, Cambridge, ACM)
  - **DOAJ** — Directory of Open Access Peer-Reviewed Journals
  - **Open Library** — Internet Archive open textbooks and reference books
  - **Wikimedia (Wikipedia)** — Verified educational reference encyclopedia
- **Google Official Education Filters**: One-click links to search any query on **Google Official (`.edu` & `.gov` only)**, **Google Scholar**, **Google Books (Textbooks)**, and **MIT OpenCourseWare via Google**.
- **AI Official Education Overview**: Streams a structured study overview grounded in the retrieved official sources directly above the results.

### 2. Worldwide AI Tools Directory (`/ai-tools`)
- **1,084+ curated AI tools & sovereign models** spanning **67+ countries**, **9 world regions**, and **91 categories** (including News & Journalism AI, Education, Productivity, Sovereign Regional Models, and Frontier Models).
- Filterable by search query, world region, country of origin, category, and age group, with shareable URL parameters (`?q=`, `?region=`, `?origin=`, `?category=`).
- Built-in CSV import support for adding custom tool lists locally.

### 3. Himexa AI Copilot (`/ai-copilot`) & Embedded Industry Consultants
- Real-time SSE streaming AI assistant powered by server-side **Google Gemini (`gemini-4-hydrogen` with automatic `gemini-3.5-flash-lite` fallback)** and optional OpenAI support.
- Frames every query from an educational perspective and attaches **Verified Official Education & Google Source cards** with favicons and authority badges beneath responses.

### 4. Official Auto-Updated AI Newsroom & RSS Syndication (`/ai-news`)
- **Live Official RSS Auto-Updater**: Pulls official announcements directly from leading AI labs and research publications via scale-to-zero Stale-While-Revalidate caching, paired with **12 editorial briefings** and Nepal/South Asia AI coverage.
- **Individual SEO Article Pages (`/ai-news/:slug`)** and outbound RSS feeds at `/rss.xml` and `/feed.xml`.

### 5. Learn AI Hub (`/learn-ai`) & Spaced Repetition Flashcards (`/ai-flashcards`)
- Structured bilingual (English/Nepali) AI learning tracks with local payment support context (eSewa, Khalti, Fonepay), curated free global university courses, an interactive AI Glossary, and a Prompt Engineering Guide.
- Science-backed **Spaced Repetition (SRS) Flashcard decks** for mastering prompt engineering and business AI workflows.

### 6. Industry Playbooks (`/ai-industries`) & Prompt Library (`/ai-prompts`)
- **10 Industry Playbooks** (`/ai-industries/:id`) with sector-specific AI use cases, tailored prompts, FAQs, and an embedded industry AI Consultant.
- **22 production-ready Prompt Blueprints** ready to copy in one click.

### 7. Creator Marketplace (`/ai-marketplace`), Community (`/ai-community`) & Dashboard (`/dashboard`)
- Browse digital prompt vaults, starter kits, and SME automation bundles.
- Google Sign-In powered by **Firebase Authentication** and per-user saved purchases stored securely in **Cloud Firestore** (strictly authenticated access only).

### 8. Public UX, Accessibility & Transparency
- **Global Quick Search (`Ctrl+K` / `Cmd+K`)**: Instant zero-cost search across AI tools, industries, prompts, and 1-click Official Education Search from any page.
- **Dark & Light Mode Toggle**: Persisted in `localStorage` with automatic system preference detection.
- **Zero-Login Tool Bookmarks**: Bookmark favorite AI tools locally in the browser with a dedicated **Saved** filter pill—no account required.
- **Public Legal & Accessibility Pages**: Dedicated `/privacy-policy` and `/terms-of-use` pages, WCAG skip-to-content navigation, and a floating Back-to-Top button.

---

## SEO, Security & Free-Tier Scaling Architecture

- **Technical, Local & AI SEO (GEO)**:
  - Server-side dynamic `<head>` injection for route-specific titles, meta descriptions, OpenGraph/Twitter cards, `hreflang`, and Schema.org JSON-LD graphs (`EducationalOrganization`, `WebSite`, `CollectionPage`, `NewsArticle`, `FAQPage`, `Product`, `LearningResource`).
  - Dynamic `/sitemap.xml`, `/robots.txt`, `/rss.xml`, `/feed.xml`, `/llms.txt`, and `/llms-full.txt`.
  - Clean keyword-rich canonical URL slugs with permanent `301` redirects from legacy paths.
- **Security Hardening**:
  - Strict HTTP security headers (`X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`).
  - Same-origin validation, JSON content-type enforcement, payload size/length limits, and URL scheme sanitization (`http:` / `https:` only) across all APIs and UI links.
  - All AI API keys remain strictly server-side (`server.ts`) and are never exposed to client bundles.
- **Zero-Cost / Free-Tier Efficiency**:
  - **0 Firestore reads** for unauthenticated public visitors.
  - **Scale-to-zero** on-demand SWR caching for RSS and official education searches (no idle background loops).
  - Native Node `zlib` **gzip compression** + CDN/browser `Cache-Control` headers across static assets, feeds, sitemaps, and search APIs.
  - Multi-layer per-IP & global AI rate limits plus single-turn LRU response caching to prevent quota spikes.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 6, Tailwind CSS 4, React Router 7, Framer Motion, Lucide Icons, Recharts, React Markdown
- **Backend**: Express, Node.js (`tsx` in dev, `esbuild` bundle in production)
- **AI & Search**: `@google/genai` (Gemini), OpenAI SDK (optional), ERIC API (`.gov`), arXiv API (Cornell), Crossref DOI API, DOAJ API, Open Library API, Wikimedia API
- **Auth & Persistence**: Firebase Authentication & Cloud Firestore

---

## Routes & API Endpoints

| Route / Endpoint | Purpose |
| --- | --- |
| `/` | Home ecosystem overview, AI Consultant, and FAQs |
| `/education-search` | Google & Official Education Search Engine + AI Study Overview |
| `/ai-tools` | 1,084+ Global AI Tools Directory (67+ countries) |
| `/ai-news` & `/ai-news/:slug` | Auto-updated official AI RSS newsroom & editorial briefings |
| `/ai-industries` & `/ai-industries/:id` | 10 Industry AI Playbooks |
| `/learn-ai` | Bilingual courses, free global courses, glossary & prompt guide |
| `/ai-prompts` | Copy-ready AI Prompt Library |
| `/ai-copilot` | Streaming Education AI Copilot with official source citations |
| `/ai-flashcards` | Spaced Repetition (SRS) Flashcards |
| `/ai-marketplace` | Digital AI Templates & Creator Marketplace |
| `/ai-community` | Weekly AI challenges & community hub |
| `/dashboard` & `/login` | Authenticated user workspace & Google Sign-In |
| `GET /api/education-search?q=...` | Live official academic & education search JSON API |
| `GET /api/news/rss` | Official auto-updated AI RSS feed JSON API |
| `POST /api/ask` | Server-side streaming AI proxy with official source grounding |
| `GET /sitemap.xml`, `/rss.xml`, `/llms.txt` | Technical & AI SEO feeds |

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (copy .env.example -> .env)
cp .env.example .env
# Add GEMINI_API_KEY (required for AI Copilot & AI Study Overview)
# Optional: OPENAI_API_KEY, APP_URL

# 3. Start full-stack development server (port 3000)
npm run dev

# 4. Typecheck & production build
npm run lint
npm run build
npm start
```

---

## License

Licensed under the [Apache License 2.0](./LICENSE).
