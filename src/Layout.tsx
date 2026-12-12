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
} from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "./lib/AuthContext";
import { cn } from "@/lib/utils";
import { QuickSearchModal } from "./components/QuickSearchModal";

export function Layout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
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

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsQuickSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 450);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navItems = [
    { name: "Home", path: "/", icon: BrainCircuit },
    ...(user ? [{ name: "Dashboard", path: "/dashboard", icon: User }] : []),
    { name: "Edu Search", path: "/education-search", icon: Search },
    { name: "Tools", path: "/ai-tools", icon: Wrench },
    { name: "Learn", path: "/learn-ai", icon: GraduationCap },
    { name: "Industries", path: "/ai-industries", icon: Layers },
    { name: "Prompts", path: "/ai-prompts", icon: BookOpen },
    { name: "Market", path: "/ai-marketplace", icon: ShoppingCart },
    { name: "AI News", path: "/ai-news", icon: Newspaper },
    { name: "Community", path: "/ai-community", icon: Users },
    { name: "Copilot", path: "/ai-copilot", icon: MessageSquare },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/20 flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-primary focus:text-primary-foreground focus:text-sm focus:font-semibold"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-2">
          <Link to="/" className="flex items-center gap-2.5 text-foreground font-bold tracking-tight group shrink-0">
            <div className="p-1.5 rounded-xl bg-gradient-to-br from-primary to-orange-500 shadow-lg shadow-primary/20 group-hover:shadow-primary/40 transition-shadow">
              <BrainCircuit className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl">Himexa</span>
          </Link>
          
          <nav className="hidden lg:flex items-center gap-3 xl:gap-5">
            {navItems.map((item) => {
               if (item.path === "/") return null;
               const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + "/");
               return (
                <Link 
                  key={item.path} 
                  to={item.path}
                  className={cn(
                    "text-sm font-medium transition-colors hover:text-foreground/80 flex items-center gap-1.5 whitespace-nowrap",
                    isActive ? "text-foreground" : "text-foreground/60"
                  )}
                >
                  <item.icon className="w-4 h-4 opacity-70 shrink-0" />
                  {item.name}
                </Link>
               )
            })}
          </nav>
          
          <div className="hidden lg:flex items-center gap-2 shrink-0">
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
                  <Button variant="ghost" size="sm" className="hidden xl:flex font-semibold">Dashboard</Button>
                </Link>
                <Button size="sm" onClick={logout} variant="outline" className="rounded-full px-4 border-border">
                  Log Out
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm" className="font-semibold px-3">Log In</Button>
                </Link>
                <Link to="/login">
                  <Button size="sm" className="rounded-full px-4 shadow-sm shadow-primary/20">
                    Get Started <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </>
            )}
          </div>
          
          <div className="lg:hidden flex items-center gap-1.5">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Open quick search"
              onClick={() => setIsQuickSearchOpen(true)}
              className="h-8 w-8"
            >
              <Search className="w-4 h-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              onClick={() => setIsDark((prev) => !prev)}
              className="h-8 w-8"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
            {!user && (
              <Link to="/login">
                <Button size="sm" variant="default" className="h-8 rounded-full px-3.5 text-xs shadow-sm shadow-primary/20">Login</Button>
              </Link>
            )}
            <Button
              variant="ghost"
              size="icon"
              aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
      </header>
      
      {/* Mobile Nav */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-b bg-background px-4 py-4 space-y-2 absolute top-16 left-0 w-full z-40 shadow-xl">
          {navItems.map((item) => {
            const isActive = item.path === "/" ? location.pathname === "/" : location.pathname === item.path || location.pathname.startsWith(item.path + "/");
            return (
             <Link 
             key={item.path} 
             to={item.path}
             onClick={() => setIsMobileMenuOpen(false)}
             className={`flex items-center gap-3 p-3 rounded-xl font-medium transition-colors ${
               isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted"
             }`}
           >
             <item.icon className="w-5 h-5" />
             {item.name}
           </Link>
            );
          })}
          {!user && (
            <div className="pt-4 mt-2 border-t">
              <Link to="/login" onClick={() => setIsMobileMenuOpen(false)}>
                 <Button className="w-full justify-center">Get Started Free</Button>
              </Link>
            </div>
          )}
          {user && (
             <div className="pt-4 mt-2 border-t">
                <Button variant="outline" onClick={() => { logout(); setIsMobileMenuOpen(false); }} className="w-full justify-center">Log Out</Button>
             </div>
          )}
        </div>
      )}

      <main id="main-content" className="flex-1 w-full flex flex-col">
        <div className="container mx-auto px-4 py-8 pb-24 md:pb-32 flex-1">
          <Outlet />
        </div>
      </main>
      
      <footer className="border-t py-12 bg-muted/30">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
           <div className="flex items-center gap-2">
              <BrainCircuit className="w-5 h-5 text-muted-foreground" />
              <span className="text-muted-foreground font-semibold tracking-tight">Himexa</span>
           </div>
           <p className="text-sm text-muted-foreground text-center md:text-left">
             &copy; {new Date().getFullYear()} Himexa · Kathmandu, Nepal. Open-Source AI &amp; Education Hub.
           </p>
           <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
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

      {showBackToTop && (
        <Button
          type="button"
          size="icon"
          variant="secondary"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-6 right-6 z-40 rounded-full shadow-lg border bg-background/90 backdrop-blur-sm hover:bg-primary hover:text-primary-foreground transition-colors"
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


