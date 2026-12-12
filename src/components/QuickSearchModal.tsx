import { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  X,
  GraduationCap,
  Wrench,
  Layers,
  BookOpen,
  Newspaper,
  MessageSquare,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import { EDUCATION_TOOLS } from "../data/educationTools";
import { INDUSTRIES, PROMPTS } from "../data/curatedData";

interface QuickSearchModalProps {
  open: boolean;
  onClose: () => void;
}

const QUICK_PAGES = [
  { name: "Google & Official Education Search", path: "/education-search", desc: "Search official academic sources (ERIC .gov, arXiv, Crossref DOI, textbooks)", icon: GraduationCap },
  { name: "Worldwide AI Tools Directory", path: "/ai-tools", desc: "Browse 1,084+ AI tools across 67+ countries", icon: Wrench },
  { name: "Official Auto-Updated AI News", path: "/ai-news", desc: "Live RSS feeds from leading AI labs & editorial briefings", icon: Newspaper },
  { name: "Education AI Copilot", path: "/ai-copilot", desc: "Stream Gemini answers grounded in official educational sources", icon: MessageSquare },
  { name: "Industry AI Playbooks", path: "/ai-industries", desc: "10 sector-specific AI guides with prompts & consultants", icon: Layers },
  { name: "Prompt Library", path: "/ai-prompts", desc: "Copy-ready prompts for study, work, and automation", icon: BookOpen },
];

export function QuickSearchModal({ open, onClose }: QuickSearchModalProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const trimmed = query.trim();
  const qLower = trimmed.toLowerCase();

  const matchingTools = useMemo(() => {
    if (!qLower) return EDUCATION_TOOLS.slice(0, 4);
    return EDUCATION_TOOLS.filter(
      (t) =>
        t.name.toLowerCase().includes(qLower) ||
        t.description.toLowerCase().includes(qLower) ||
        t.category.toLowerCase().includes(qLower) ||
        (t.origin && t.origin.toLowerCase().includes(qLower))
    ).slice(0, 6);
  }, [qLower]);

  const matchingIndustries = useMemo(() => {
    if (!qLower) return [];
    return INDUSTRIES.filter(
      (ind) =>
        ind.name.toLowerCase().includes(qLower) ||
        ind.description.toLowerCase().includes(qLower)
    ).slice(0, 3);
  }, [qLower]);

  const matchingPrompts = useMemo(() => {
    if (!qLower) return [];
    return PROMPTS.filter(
      (p) =>
        p.title.toLowerCase().includes(qLower) ||
        p.text.toLowerCase().includes(qLower) ||
        p.industry.toLowerCase().includes(qLower)
    ).slice(0, 3);
  }, [qLower]);

  if (!open) return null;

  const goTo = (path: string) => {
    onClose();
    navigate(path);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (trimmed) {
      goTo(`/education-search?q=${encodeURIComponent(trimmed)}`);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 backdrop-blur-xs p-4 pt-[10vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Global quick search"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border bg-background shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <form onSubmit={handleSubmit} className="flex items-center border-b px-4 py-3 gap-3">
          <Search className="w-5 h-5 text-muted-foreground shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search AI tools, industries, prompts, or press Enter for Official Edu Search..."
            className="flex-1 bg-transparent text-sm md:text-base outline-none placeholder:text-muted-foreground"
            aria-label="Search Himexa"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="text-xs text-muted-foreground hover:text-foreground px-1.5 py-0.5"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1 rounded-lg hover:bg-muted text-muted-foreground"
          >
            <X className="w-4 h-4" />
          </button>
        </form>

        <div className="max-h-[65vh] overflow-y-auto p-3 space-y-4">
          {/* Primary Action: Official Education Search */}
          {trimmed && (
            <button
              type="button"
              onClick={() => goTo(`/education-search?q=${encodeURIComponent(trimmed)}`)}
              className="w-full flex items-center justify-between gap-3 p-3 rounded-xl bg-primary/10 hover:bg-primary/15 border border-primary/20 text-left transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <ShieldCheck className="w-5 h-5 text-primary shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-primary truncate">
                    Search Official Education Sources for &ldquo;{trimmed}&rdquo;
                  </div>
                  <div className="text-xs text-muted-foreground truncate">
                    ERIC (.gov), Cornell arXiv, Crossref DOI, DOAJ, Open Library &amp; Google (.edu/.gov)
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-primary shrink-0" />
            </button>
          )}

          {/* Quick Navigation (when empty) */}
          {!trimmed && (
            <div>
              <div className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Quick Navigation
              </div>
              <div className="grid sm:grid-cols-2 gap-1.5">
                {QUICK_PAGES.map((page) => (
                  <button
                    key={page.path}
                    type="button"
                    onClick={() => goTo(page.path)}
                    className="flex items-start gap-2.5 p-2.5 rounded-xl hover:bg-muted text-left transition-colors"
                  >
                    <page.icon className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{page.name}</div>
                      <div className="text-xs text-muted-foreground truncate">{page.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Matching AI Tools */}
          {matchingTools.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <span>AI Tools Directory</span>
                {trimmed && (
                  <button
                    type="button"
                    onClick={() => goTo(`/ai-tools?q=${encodeURIComponent(trimmed)}`)}
                    className="text-primary hover:underline normal-case font-medium"
                  >
                    View all matching tools
                  </button>
                )}
              </div>
              <div className="space-y-1">
                {matchingTools.map((tool) => (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => goTo(`/ai-tools?q=${encodeURIComponent(tool.name)}`)}
                    className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl hover:bg-muted text-left transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate flex items-center gap-2">
                        <span>{tool.name}</span>
                        {tool.origin && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary font-medium">
                            {tool.origin}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground truncate">{tool.category}</div>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Matching Industries */}
          {matchingIndustries.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Industry Playbooks
              </div>
              <div className="space-y-1">
                {matchingIndustries.map((ind) => (
                  <button
                    key={ind.id}
                    type="button"
                    onClick={() => goTo(`/ai-industries/${ind.id}`)}
                    className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl hover:bg-muted text-left transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{ind.name}</div>
                      <div className="text-xs text-muted-foreground truncate">{ind.description}</div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Matching Prompts */}
          {matchingPrompts.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Prompt Blueprints
              </div>
              <div className="space-y-1">
                {matchingPrompts.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => goTo("/ai-prompts")}
                    className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl hover:bg-muted text-left transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{p.title}</div>
                      <div className="text-xs text-muted-foreground truncate">{p.text}</div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="border-t bg-muted/30 px-4 py-2 flex items-center justify-between text-[11px] text-muted-foreground">
          <span>Press Enter for Official Education Search</span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
}
