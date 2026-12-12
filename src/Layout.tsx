import { Outlet, Link, useLocation } from "react-router-dom";
import { BrainCircuit, BookOpen, Layers, Menu, X, Wrench, GraduationCap, FileText, MessageSquare, ShoppingCart, Newspaper, Users, User, ArrowRight, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "./lib/AuthContext";
import { cn } from "@/lib/utils";

export function Layout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();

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
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 text-foreground font-bold tracking-tight group">
            <div className="p-1.5 rounded-xl bg-gradient-to-br from-primary to-orange-500 shadow-lg shadow-primary/20 group-hover:shadow-primary/40 transition-shadow">
              <BrainCircuit className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl">Himexa</span>
          </Link>
          
          <nav className="hidden lg:flex items-center gap-8">
            {navItems.map((item) => {
               if (item.path === "/") return null;
               const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + "/");
               return (
                <Link 
                  key={item.path} 
                  to={item.path}
                  className={cn(
                    "text-sm font-medium transition-colors hover:text-foreground/80 flex items-center gap-1.5",
                    isActive ? "text-foreground" : "text-foreground/60"
                  )}
                >
                  <item.icon className="w-4 h-4 opacity-70" />
                  {item.name}
                </Link>
               )
            })}
          </nav>
          
          <div className="hidden lg:flex items-center gap-4">
            <Link to="/product-blueprint" className="text-xs font-semibold text-muted-foreground hover:text-foreground mr-2">PRD</Link>
            
            {user ? (
              <>
                <Link to="/dashboard">
                  <Button variant="ghost" size="sm" className="hidden xl:flex font-semibold">Dashboard</Button>
                </Link>
                <Button size="sm" onClick={logout} variant="outline" className="rounded-full px-5 border-border">
                  Log Out
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm" className="font-semibold px-4">Log In</Button>
                </Link>
                <Link to="/login">
                  <Button size="sm" className="rounded-full px-5 shadow-sm shadow-primary/20">
                    Get Started <ArrowRight className="w-4 h-4 ml-1.5" />
                  </Button>
                </Link>
              </>
            )}
          </div>
          
          <div className="lg:hidden flex items-center gap-2">
            {!user && (
              <Link to="/login">
                <Button size="sm" variant="default" className="h-8 rounded-full px-4 text-xs shadow-sm shadow-primary/20">Login</Button>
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
          <Link
            to="/product-blueprint"
            onClick={() => setIsMobileMenuOpen(false)}
            className={`flex items-center gap-3 p-3 rounded-xl font-medium transition-colors ${
              location.pathname === "/product-blueprint" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted"
            }`}
          >
            <FileText className="w-5 h-5" />
            PRD &amp; Specs
          </Link>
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

      <main className="flex-1 w-full flex flex-col">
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
             &copy; {new Date().getFullYear()} Himexa · Kathmandu, Nepal. Prepare for the AI Future.
           </p>
           <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
             <Link to="/product-blueprint" className="hover:text-foreground">PRD &amp; Specs</Link>
             <Link to="/ai-flashcards" className="hover:text-foreground">SRS Flashcards</Link>
             <Link to="/ai-community" className="hover:text-foreground">Community</Link>
             <a href="/rss.xml" className="hover:text-foreground">RSS Feed</a>
             <a href="/sitemap.xml" className="hover:text-foreground">Sitemap</a>
             <a href="/llms.txt" className="hover:text-foreground">llms.txt</a>
           </div>
        </div>
      </footer>
    </div>
  );
}

