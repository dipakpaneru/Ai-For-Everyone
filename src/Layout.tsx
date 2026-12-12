import { Outlet, Link, useLocation } from "react-router-dom";
import {
  BrainCircuit,
  BookOpen,
  Layers,
  Menu,
  X,
  Wrench,
  GraduationCap,
  MessageSquare,
  ShoppingCart,
  Newspaper,
  Users,
  User,
  ArrowRight,
  Search,
  Sun,
  Moon,
  ArrowUp,
  ChevronDown,
  FileType,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "./lib/AuthContext";
import { cn } from "@/lib/utils";
import { QuickSearchModal } from "./components/QuickSearchModal";

export function Layout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [isQuickSearchOpen, setIsQuickSearchOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    try {
      const saved = window.localStorage.getItem("himexa_theme");
      if (saved === "dark") return true;
      if (saved === "light") return false;
      return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
    } catch {
      return false;
    }
  });

  const moreMenuRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const { user, logout } = useAuth();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    try {
      window.localStorage.setItem("himexa_theme", isDark ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  // Close menus on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsMoreMenuOpen(false);
  }, [location.pathname, location.search]);

  // Lock body scroll while mobile drawer is open
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isMobileMenuOpen]);

  // Global keyboard shortcuts (Ctrl/Cmd+K & Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsMobileMenuOpen(false);
        setIsMoreMenuOpen(false);
        setIsQuickSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setIsMobileMenuOpen(false);
        setIsMoreMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Close desktop "More" dropdown when clicking outside
  useEffect(() => {
    if (!isMoreMenuOpen) return;
    const onClickOutside = (e: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setIsMoreMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [isMoreMenuOpen]);

  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 450);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Primary navigation links (visible inline at lg+ so 1024px laptops never overflow)
  const coreNavItems = [
    { name: "Edu Search", path: "/education-search", icon: Search },
    { name: "Tools", path: "/ai-tools", icon: Wrench },
    { name: "Learn", path: "/learn-ai", icon: GraduationCap },
    { name: "AI News", path: "/ai-news", icon: Newspaper },
    { name: "Copilot", path: "/ai-copilot", icon: MessageSquare },
  ];

  // Extended inline links shown on xl+ (1280px+) and inside "More" dropdown on lg (1024px–1279px)
  const xlInlineItems = [
    { name: "Industries", path: "/ai-industries", icon: Layers },
    { name: "Prompts", path: "/ai-prompts", icon: BookOpen },
  ];

  // Secondary links inside the desktop "More" dropdown
  const moreNavItems = [
    { name: "Marketplace", path: "/ai-marketplace", icon: ShoppingCart, desc: "Templates, prompt vaults & kits" },
    { name: "Community", path: "/ai-community", icon: Users, desc: "Weekly AI challenges & network" },
    { name: "Flashcards", path: "/ai-flashcards", icon: FileType, desc: "Spaced repetition prompt mastery" },
  ];

  // Complete flat list for the responsive Mobile & Tablet drawer (< lg)
  const mobileNavItems = [
    { name: "Home", path: "/", icon: BrainCircuit },
    ...(user ? [{ name: "Dashboard", path: "/dashboard", icon: User }] : []),
    ...coreNavItems,
    ...xlInlineItems,
    { name: "Marketplace", path: "/ai-marketplace", icon: ShoppingCart },
    { name: "Community", path: "/ai-community", icon: Users },
    { name: "Flashcards", path: "/ai-flashcards", icon: FileType },
  ];

  const isRouteActive = (path: string) =>
    path === "/"
      ? location.pathname === "/"
      : location.pathname === path || location.pathname.startsWith(path + "/");

  const isMoreSectionActive =
    moreNavItems.some((item) => isRouteActive(item.path)) ||
    xlInlineItems.some((item) => isRouteActive(item.path));

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/20 flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-primary focus:text-primary-foreground focus:text-sm focus:font-semibold"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur-md supports-[backdrop-filter]:bg-background/75">
        <div className="container mx-auto px-3 sm:px-4 h-16 flex items-center justify-between gap-2">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2 sm:gap-2.5 text-foreground font-bold tracking-tight group shrink-0">
            <div className="p-1.5 rounded-xl bg-gradient-to-br from-primary to-orange-500 shadow-lg shadow-primary/20 group-hover:shadow-primary/40 transition-shadow">
              <BrainCircuit className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg sm:text-xl">Himexa</span>
          </Link>

          {/* Desktop / Laptop Navigation (lg+) */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1 xl:gap-1.5">
            {coreNavItems.map((item) => {
              const active = isRouteActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "px-2.5 xl:px-3 py-1.5 rounded-full text-sm font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap",
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-foreground/70 hover:text-foreground hover:bg-muted/70"
                  )}
                >
                  <item.icon className="w-4 h-4 opacity-80 shrink-0" />
                  {item.name}
                </Link>
              );
            })}

            {/* Shown inline on xl+ (1280px+) */}
            {xlInlineItems.map((item) => {
              const active = isRouteActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "hidden xl:flex px-3 py-1.5 rounded-full text-sm font-medium transition-colors items-center gap-1.5 whitespace-nowrap",
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-foreground/70 hover:text-foreground hover:bg-muted/70"
                  )}
                >
                  <item.icon className="w-4 h-4 opacity-80 shrink-0" />
                  {item.name}
                </Link>
              );
            })}

            {/* More Dropdown (holds xlInlineItems on lg + secondary sections on all desktop widths) */}
            <div className="relative" ref={moreMenuRef}>
              <button
                type="button"
                onClick={() => setIsMoreMenuOpen((prev) => !prev)}
                aria-expanded={isMoreMenuOpen}
                aria-haspopup="menu"
                className={cn(
                  "px-2.5 xl:px-3 py-1.5 rounded-full text-sm font-medium transition-colors flex items-center gap-1 whitespace-nowrap",
                  isMoreMenuOpen || isMoreSectionActive
                    ? "bg-primary/10 text-primary"
                    : "text-foreground/70 hover:text-foreground hover:bg-muted/70"
                )}
              >
                More
                <ChevronDown
                  className={cn(
                    "w-3.5 h-3.5 transition-transform duration-150",
                    isMoreMenuOpen && "rotate-180"
                  )}
                />
              </button>

              {isMoreMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 rounded-2xl border bg-popover text-popover-foreground shadow-xl p-2 space-y-1 animate-in fade-in zoom-in-95 duration-150"
                >
                  {/* Industries & Prompts visible here on lg (1024px–1279px) */}
                  <div className="xl:hidden space-y-1 pb-1 mb-1 border-b">
                    {xlInlineItems.map((item) => {
                      const active = isRouteActive(item.path);
                      return (
                        <Link
                          key={item.path}
                          to={item.path}
                          role="menuitem"
                          onClick={() => setIsMoreMenuOpen(false)}
                          className={cn(
                            "flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors",
                            active
                              ? "bg-primary/10 text-primary"
                              : "hover:bg-muted text-foreground"
                          )}
                        >
                          <item.icon className="w-4 h-4 text-primary shrink-0" />
                          <span>{item.name}</span>
                        </Link>
                      );
                    })}
                  </div>

                  {moreNavItems.map((item) => {
                    const active = isRouteActive(item.path);
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        role="menuitem"
                        onClick={() => setIsMoreMenuOpen(false)}
                        className={cn(
                          "flex items-start gap-3 px-3 py-2 rounded-xl transition-colors",
                          active
                            ? "bg-primary/10 text-primary"
                            : "hover:bg-muted text-foreground"
                        )}
                      >
                        <item.icon className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <div className="text-sm font-medium leading-tight">{item.name}</div>
                          <div className="text-[11px] text-muted-foreground leading-snug mt-0.5">
                            {item.desc}
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>

          {/* Desktop / Laptop Right Actions */}
          <div className="hidden lg:flex items-center gap-1.5 xl:gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsQuickSearchOpen(true)}
              aria-label="Open quick search (Ctrl+K)"
              className="h-8 px-2.5 rounded-full text-xs text-muted-foreground gap-1.5"
              title="Quick Search (Ctrl+K)"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden 2xl:inline">Search</span>
              <kbd className="hidden xl:inline-flex items-center rounded border bg-muted px-1 text-[10px] font-mono">
                ⌘K
              </kbd>
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              title={isDark ? "Switch to light mode" : "Switch to dark mode"}
              className="h-8 w-8 rounded-full"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>

            {user ? (
              <>
                <Link to="/dashboard">
                  <Button
                    variant={isRouteActive("/dashboard") ? "secondary" : "ghost"}
                    size="sm"
                    className="h-8 rounded-full px-3 font-semibold gap-1.5"
                  >
                    <User className="w-3.5 h-3.5" />
                    Dashboard
                  </Button>
                </Link>
                <Button size="sm" onClick={logout} variant="outline" className="h-8 rounded-full px-3.5 border-border">
                  Log Out
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm" className="h-8 font-semibold px-3">
                    Log In
                  </Button>
                </Link>
                <Link to="/login">
                  <Button size="sm" className="h-8 rounded-full px-4 shadow-sm shadow-primary/20">
                    Get Started <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile & Tablet Right Actions (< lg) */}
          <div className="lg:hidden flex items-center gap-1 sm:gap-1.5 shrink-0">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Open quick search"
              onClick={() => {
                setIsMobileMenuOpen(false);
                setIsQuickSearchOpen(true);
              }}
              className="h-9 w-9 rounded-full"
            >
              <Search className="w-4 h-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              onClick={() => setIsDark((prev) => !prev)}
              className="h-9 w-9 rounded-full"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
            {user ? (
              <Link to="/dashboard" className="hidden sm:inline-flex">
                <Button size="sm" variant="outline" className="h-8 rounded-full px-3 text-xs">
                  Dashboard
                </Button>
              </Link>
            ) : (
              <Link to="/login" className="hidden sm:inline-flex">
                <Button size="sm" variant="default" className="h-8 rounded-full px-3.5 text-xs shadow-sm shadow-primary/20">
                  Login
                </Button>
              </Link>
            )}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              className="h-9 w-9 rounded-full"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>
      </header>

      {/* Fixed Scrollable Mobile & Tablet Navigation Drawer (< lg) */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-16 bottom-0 z-40">
          {/* Dimmed backdrop to close on outside tap */}
          <div
            className="absolute inset-0 bg-black/45 backdrop-blur-xs"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-hidden="true"
          />

          <nav
            id="mobile-navigation-drawer"
            aria-label="Mobile navigation"
            className="relative bg-background border-b shadow-2xl max-h-[calc(100dvh-4rem)] overflow-y-auto px-4 py-4 space-y-4 animate-in slide-in-from-top-2 duration-150"
          >
            {/* Quick Search shortcut inside drawer */}
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                setIsQuickSearchOpen(true);
              }}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl border bg-muted/40 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <Search className="w-4 h-4 shrink-0" />
              <span>Quick search tools, prompts &amp; official edu sources...</span>
            </button>

            {/* 1-col on phone, 2-col grid on tablet for fast reach */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {mobileNavItems.map((item) => {
                const active = isRouteActive(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-3.5 py-3 rounded-xl font-medium text-sm transition-colors",
                      active
                        ? "bg-primary/10 text-primary"
                        : "text-foreground/80 hover:bg-muted"
                    )}
                  >
                    <item.icon className="w-4 h-4 shrink-0" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </div>

            {/* Auth CTA Footer in Drawer */}
            <div className="pt-3 border-t flex flex-col sm:flex-row gap-2">
              {!user ? (
                <>
                  <Link to="/login" onClick={() => setIsMobileMenuOpen(false)} className="flex-1">
                    <Button className="w-full justify-center rounded-xl">
                      Get Started Free <ArrowRight className="w-4 h-4 ml-1.5" />
                    </Button>
                  </Link>
                  <Link to="/login" onClick={() => setIsMobileMenuOpen(false)} className="sm:w-auto">
                    <Button variant="outline" className="w-full justify-center rounded-xl">
                      Log In
                    </Button>
                  </Link>
                </>
              ) : (
                <Button
                  variant="outline"
                  onClick={() => {
                    logout();
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full justify-center rounded-xl"
                >
                  Log Out
                </Button>
              )}
            </div>
          </nav>
        </div>
      )}

      <main id="main-content" className="flex-1 w-full flex flex-col">
        <div className="container mx-auto px-4 py-8 pb-24 md:pb-32 flex-1">
          <Outlet />
        </div>
      </main>

      <footer className="border-t py-10 sm:py-12 bg-muted/30">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <BrainCircuit className="w-5 h-5 text-muted-foreground" />
            <span className="text-muted-foreground font-semibold tracking-tight">Himexa</span>
          </div>
          <p className="text-sm text-muted-foreground text-center md:text-left">
            &copy; {new Date().getFullYear()} Himexa · Kathmandu, Nepal. Open-Source AI &amp; Education Hub.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
            <Link to="/education-search" className="hover:text-foreground">Edu Search</Link>
            <Link to="/ai-flashcards" className="hover:text-foreground">SRS Flashcards</Link>
            <Link to="/ai-community" className="hover:text-foreground">Community</Link>
            <Link to="/privacy-policy" className="hover:text-foreground">Privacy</Link>
            <Link to="/terms-of-use" className="hover:text-foreground">Terms</Link>
            <a href="/rss.xml" className="hover:text-foreground">RSS Feed</a>
            <a href="/sitemap.xml" className="hover:text-foreground">Sitemap</a>
            <a href="/llms.txt" className="hover:text-foreground">llms.txt</a>
          </div>
        </div>
      </footer>

      {showBackToTop && !isMobileMenuOpen && (
        <Button
          type="button"
          size="icon"
          variant="secondary"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-6 right-6 z-30 rounded-full shadow-lg border bg-background/90 backdrop-blur-sm hover:bg-primary hover:text-primary-foreground transition-colors"
        >
          <ArrowUp className="w-4 h-4" />
        </Button>
      )}

      <QuickSearchModal
        open={isQuickSearchOpen}
        onClose={() => setIsQuickSearchOpen(false)}
      />
    </div>
  );
}



