import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trophy, BookOpen, Bookmark, PlayCircle, Star, Flame, Loader2, ArrowUpRight, TrendingUp } from "lucide-react";
import { useAuth } from "../lib/AuthContext";
import { Navigate, Link } from "react-router-dom";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { collection, getDocs, limit, orderBy, query } from "firebase/firestore";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { SEO } from "../components/SEO";

function formatPurchasedDate(value: any): string {
  if (!value) return "Recently";
  if (typeof value?.toDate === "function") {
    return value.toDate().toLocaleDateString();
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "Recently" : parsed.toLocaleDateString();
}

const ACTIVITY_DATA = [
  { name: 'Mon', xp: 120 },
  { name: 'Tue', xp: 250 },
  { name: 'Wed', xp: 180 },
  { name: 'Thu', xp: 300 },
  { name: 'Fri', xp: 150 },
  { name: 'Sat', xp: 400 },
  { name: 'Sun', xp: 220 },
];

export function UserDashboard() {
  const { user, loading } = useAuth();
  const [purchases, setPurchases] = useState<any[]>([]);
  const [loadingPurchases, setLoadingPurchases] = useState(true);
  const [expandedAssetId, setExpandedAssetId] = useState<string | number | null>(null);
  
  useEffect(() => {
    if (!user) return;
    const purchasesPath = `users/${user.uid}/purchases`;
    const fetchPurchases = async () => {
      try {
        const q = query(
          collection(db, "users", user.uid, "purchases"),
          orderBy("purchasedAt", "desc"),
          limit(50)
        );
        const qs = await getDocs(q);
        const data = qs.docs.map(d => d.data());
        setPurchases(data);
      } catch (error) {
        try {
          handleFirestoreError(error, OperationType.LIST, purchasesPath);
        } catch {
          // Structured error logged by handleFirestoreError
        }
      } finally {
        setLoadingPurchases(false);
      }
    };
    fetchPurchases();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto py-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <SEO
        title="Metrics Dashboard | Himexa"
        description="Track your AI learning velocity, XP streak, enrolled bootcamps, and digital marketplace assets on Himexa."
        noindex
      />
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Metrics Dashboard</h1>
          <p className="text-muted-foreground text-lg">
            Welcome back, {user.displayName || "Learner"}! Track your learning velocity and ecosystem engagement.
          </p>
        </div>
        <div className="flex items-center gap-2">
           <Badge variant="secondary" className="px-3 py-1 font-medium text-sm">
             <Trophy className="w-3.5 h-3.5 mr-1 text-primary" /> Phase 1 Learner
           </Badge>
        </div>
      </div>
      
      {/* Gamification / Stats Section (Metrix Style) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border shadow-sm bg-card hover:bg-muted/10 transition-colors">
          <CardContent className="p-5 flex flex-col gap-1">
            <div className="flex items-center justify-between text-primary mb-2">
              <Trophy className="w-5 h-5" />
              <Badge variant="outline" className="text-[10px] bg-primary/10 border-none text-primary">Top 10%</Badge>
            </div>
            <div className="text-3xl font-extrabold tracking-tight">1,250 <span className="text-sm font-medium text-muted-foreground ml-1">XP</span></div>
            <div className="text-sm text-muted-foreground flex items-center mt-1">
              <ArrowUpRight className="w-3 h-3 text-green-500 mr-1" />
              <span className="text-green-500 font-medium">+150</span> this week
            </div>
          </CardContent>
        </Card>
        
        <Card className="border shadow-sm bg-card hover:bg-muted/10 transition-colors">
          <CardContent className="p-5 flex flex-col gap-1">
            <div className="flex items-center justify-between text-orange-500 mb-2">
              <Flame className="w-5 h-5" />
            </div>
            <div className="text-3xl font-extrabold tracking-tight">5 <span className="text-sm font-medium text-muted-foreground ml-1">Days</span></div>
            <div className="text-sm text-muted-foreground mt-1">Active Learning Streak</div>
          </CardContent>
        </Card>
        
        <Card className="border shadow-sm bg-card hover:bg-muted/10 transition-colors">
          <CardContent className="p-5 flex flex-col gap-1">
            <div className="flex items-center justify-between text-blue-500 mb-2">
              <Star className="w-5 h-5" />
            </div>
            <div className="text-3xl font-extrabold tracking-tight">4</div>
            <div className="text-sm text-muted-foreground mt-1">Badges Earned</div>
          </CardContent>
        </Card>
        
        <Card className="border shadow-sm bg-card hover:bg-muted/10 transition-colors">
          <CardContent className="p-5 flex flex-col gap-1">
            <div className="flex items-center justify-between text-green-500 mb-2">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="text-3xl font-extrabold tracking-tight">2</div>
            <div className="text-sm text-muted-foreground mt-1">Courses Completed</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Column - Charts & Activity */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          <Card className="shadow-sm border-border">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" /> Learning Velocity
                </CardTitle>
                <div className="text-sm text-muted-foreground">This Week</div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[250px] w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ACTIVITY_DATA} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
                    <Tooltip 
                      cursor={{ fill: 'var(--muted)' }}
                      contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '8px' }}
                      itemStyle={{ color: 'var(--foreground)' }}
                    />
                    <Bar dataKey="xp" fill="var(--primary)" radius={[4, 4, 0, 0]} barSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <PlayCircle className="w-5 h-5 text-foreground" /> Enrolled Programs
              </h2>
            </div>
            <Card className="hover:shadow-md transition-shadow border-primary/20">
              <CardContent className="p-0 flex flex-col sm:flex-row">
                <div className="w-full sm:w-1/3 min-h-[160px] bg-muted relative overflow-hidden group">
                  <div className="absolute inset-0 bg-primary/10 flex items-center justify-center transition-colors group-hover:bg-primary/20">
                    <PlayCircle className="w-12 h-12 text-primary/80 transition-transform group-hover:scale-110" />
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-center">
                  <div className="flex justify-between items-start mb-2">
                    <Badge className="bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 border-none">Cohort Active</Badge>
                    <span className="text-xs font-mono text-muted-foreground">ID: HX-802</span>
                  </div>
                  <h3 className="font-semibold text-xl mb-1">Himexa Learn: AI Practical Bootcamp</h3>
                  <p className="text-sm text-muted-foreground mb-4">Mastering the basics of prompting and automation for daily workflows.</p>
                  
                  <div className="flex items-center justify-between text-sm text-foreground font-medium mb-2">
                    <span className="text-primary font-bold">60% Complete</span>
                    <span>12/20 Lessons</span>
                  </div>
                  <Progress value={60} className="h-2 mb-4 bg-muted" />
                  <Link to="/learn-ai">
                    <Button className="w-fit shadow-sm">Resume Learning</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </section>
        </div>

        {/* Side Column - Notifications & Saved */}
        <div className="flex flex-col gap-6">
          <Card className="border shadow-sm">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-base flex items-center gap-2">
                 <Bookmark className="w-4 h-4 text-primary" /> Digital Ecosystem Assets
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="flex flex-col">
                {loadingPurchases ? (
                  <div className="flex items-center justify-center p-8">
                    <Loader2 className="w-5 h-5 animate-spin text-primary" />
                  </div>
                ) : purchases.length > 0 ? (
                  purchases.map(p => (
                    <div key={p.id} className="p-4 border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="font-semibold text-sm">{p.name}</h4>
                        <Badge variant="outline" className="text-[10px] text-muted-foreground border-border">{p.price || "NPR 499"}</Badge>
                      </div>
                      <span className="text-[11px] text-muted-foreground block mb-2">Purchased {formatPurchasedDate(p.purchasedAt)}</span>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 text-xs px-3 w-full"
                        onClick={() => setExpandedAssetId(expandedAssetId === p.id ? null : p.id)}
                      >
                        {expandedAssetId === p.id ? "Hide Details" : "Access Details"}
                      </Button>
                      {expandedAssetId === p.id && (
                        <div className="mt-2 rounded-md bg-muted/50 p-2.5 text-xs text-muted-foreground space-y-1.5">
                          <p>License Status: <strong className="text-foreground">Active</strong></p>
                          <p>Asset ID: <span className="font-mono">HX-ASSET-{p.id}</span></p>
                          <Link to="/ai-marketplace" className="text-primary hover:underline inline-block font-medium">
                            View in Marketplace
                          </Link>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center text-sm text-muted-foreground py-8 px-4 flex flex-col items-center gap-2">
                    <Bookmark className="w-8 h-8 text-muted/50" />
                    <p>No assets yet. Explore the Himexa Marketplace!</p>
                    <Link to="/ai-marketplace">
                      <Button variant="outline" size="sm" className="mt-1">Browse Marketplace</Button>
                    </Link>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-primary/5 border-primary/20 shadow-sm relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl -mr-16 -mt-16"></div>
             <CardHeader className="pb-2">
               <CardTitle className="text-base flex items-center gap-2">
                 <Trophy className="w-4 h-4 text-primary" /> Next Benchmark
               </CardTitle>
             </CardHeader>
             <CardContent>
               <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                 Complete 2 more assignments this week to unlock the <strong className="text-foreground">Prompt Engineer Level 1</strong> badge and 50 bonus XP!
               </p>
               <Progress value={80} className="h-2 mb-2 bg-muted/60" />
               <div className="text-xs text-right text-foreground font-medium">80% to goal</div>
             </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
}

