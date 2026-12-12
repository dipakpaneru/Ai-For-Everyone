import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShoppingCart, CheckCircle2, Zap, LayoutTemplate, MessageSquare, Terminal, FileType, Video, AlertCircle } from "lucide-react";
import { useAuth } from "../lib/AuthContext";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { collection, doc, getDocs, limit, query, serverTimestamp, setDoc } from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { SEO, buildBreadcrumbSchema, getSiteOrigin } from "../components/SEO";

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } }
};

const PRODUCTS = [
  {
    id: 1,
    name: "AI Creator Pack",
    category: "Bundle",
    description: "A comprehensive pack of ChatGPT prompts and Notion templates for creators.",
    price: "$49",
    icon: <LayoutTemplate className="w-8 h-8 text-blue-500" />,
    bg: "bg-blue-500/10",
    color: "text-blue-500",
    popular: true,
  },
  {
    id: 2,
    name: "Marketing Prompt Vault",
    category: "Prompts",
    description: "100+ tested prompts for digital marketers, SEO specialists, and copywriters.",
    price: "$29",
    icon: <MessageSquare className="w-8 h-8 text-indigo-500" />,
    bg: "bg-indigo-500/10",
    color: "text-indigo-500",
    popular: false,
  },
  {
    id: 3,
    name: "Developer Starter Kit",
    category: "DevTools",
    description: "Setup your VS Code with AI extensions and learn how to pair program with AI.",
    price: "$39",
    icon: <Terminal className="w-8 h-8 text-emerald-500" />,
    bg: "bg-emerald-500/10",
    color: "text-emerald-500",
    popular: false,
  },
  {
    id: 4,
    name: "AI Automation Scripts",
    category: "Scripts",
    description: "Python scripts to automate your daily boring tasks with Google Sheets and AI.",
    price: "$59",
    icon: <Zap className="w-8 h-8 text-yellow-500" />,
    bg: "bg-yellow-500/10",
    color: "text-yellow-500",
    popular: true,
  },
  {
    id: 5,
    name: "Teacher's Guide to AI",
    category: "Education",
    description: "Rubric generators, lesson planners, and student grading assistants.",
    price: "$19",
    icon: <FileType className="w-8 h-8 text-rose-500" />,
    bg: "bg-rose-500/10",
    color: "text-rose-500",
    popular: false,
  },
  {
    id: 6,
    name: "Video Editor Assets",
    category: "Media",
    description: "AI-generated sound effects, transitions, and Midjourney prompt formulas.",
    price: "$45",
    icon: <Video className="w-8 h-8 text-cyan-500" />,
    bg: "bg-cyan-500/10",
    color: "text-cyan-500",
    popular: false,
  }
];

export function Marketplace() {
  const { user } = useAuth();
  const [purchasedIds, setPurchasedIds] = useState<number[]>([]);
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "error" | "success" | "auth"; text: string } | null>(null);
  const origin = getSiteOrigin();

  useEffect(() => {
    if (!user) {
      setPurchasedIds([]);
      return;
    }
    let active = true;
    const purchasesPath = `users/${user.uid}/purchases`;
    const loadPurchases = async () => {
      try {
        const snapshot = await getDocs(query(collection(db, "users", user.uid, "purchases"), limit(50)));
        if (!active) return;
        const ids = snapshot.docs
          .map((d) => Number(d.data().id ?? d.id))
          .filter((id) => !Number.isNaN(id));
        setPurchasedIds(ids);
      } catch (e) {
        try {
          handleFirestoreError(e, OperationType.LIST, purchasesPath);
        } catch {
          if (active) {
            setFeedback({ type: "error", text: "Unable to load your purchased assets right now." });
          }
        }
      }
    };
    loadPurchases();
    return () => {
      active = false;
    };
  }, [user]);

  const categories = useMemo(() => {
    return Array.from(new Set(PRODUCTS.map(p => p.category))).sort();
  }, []);

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter(p => selectedCategory ? p.category === selectedCategory : true);
  }, [selectedCategory]);

  const handlePurchase = async (product: typeof PRODUCTS[0]) => {
    setFeedback(null);
    if (!user) {
      setFeedback({ type: "auth", text: "Please log in to purchase digital assets." });
      return;
    }
    setLoadingId(product.id);
    const docPath = `users/${user.uid}/purchases/${product.id}`;
    try {
      await setDoc(doc(db, "users", user.uid, "purchases", product.id.toString()), {
        id: product.id,
        userId: user.uid,
        name: product.name.slice(0, 120),
        price: product.price.slice(0, 32),
        purchasedAt: serverTimestamp(),
      });
      setPurchasedIds(prev => (prev.includes(product.id) ? prev : [...prev, product.id]));
      setFeedback({ type: "success", text: `Unlocked "${product.name}". It is now available in your Dashboard.` });
    } catch (e: any) {
      try {
        handleFirestoreError(e, OperationType.CREATE, docPath);
      } catch {
        setFeedback({ type: "error", text: `Error processing purchase: ${e?.message || "Please try again."}` });
      }
    } finally {
      setLoadingId(null);
    }
  };

  const marketplaceJsonLd = [
    buildBreadcrumbSchema(origin, [
      { name: "Home", path: "/" },
      { name: "Marketplace", path: "/ai-marketplace" },
    ]),
    {
      "@type": "ItemList",
      name: "Himexa AI Creator Marketplace",
      numberOfItems: PRODUCTS.length,
      itemListElement: PRODUCTS.map((product, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        item: {
          "@type": "Product",
          name: product.name,
          description: product.description,
          category: product.category,
          brand: { "@id": `${origin}/#organization` },
          offers: {
            "@type": "Offer",
            price: product.price.replace(/[^0-9.]/g, ""),
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
            url: `${origin}/ai-marketplace`,
          },
        },
      })),
    },
  ];

  return (
    <div className="flex flex-col gap-12 max-w-6xl mx-auto py-12 px-4 md:px-6 font-sans">
      <SEO
        title="AI Creator Marketplace & Digital Assets | Himexa"
        description="Download tested AI prompt vaults, Notion creator bundles, Python automation scripts, and developer starter kits curated for Nepali and global builders."
        keywords={[
          "AI marketplace Nepal",
          "AI templates",
          "Prompt vaults",
          "AI automation scripts",
          "Digital creator assets",
        ]}
        jsonLd={marketplaceJsonLd}
      />
      
      {/* Header Section */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <Badge variant="outline" className="mb-2 bg-primary/5 text-primary border-primary/20 px-3 py-1 text-xs uppercase tracking-widest font-semibold">
          Digital Assets
        </Badge>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-balance">
          Premium <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-indigo-500">Creator Hub</span>
        </h1>
        <p className="text-muted-foreground text-lg md:text-xl leading-relaxed text-balance">
          Accelerate your workflows with highly-curated prompts, actionable blueprints, and ready-to-deploy automated systems.
        </p>
      </div>

      {feedback && (
        <div
          className={cn(
            "flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm",
            feedback.type === "success"
              ? "border-green-500/30 bg-green-500/10 text-green-700 dark:text-green-400"
              : "border-destructive/30 bg-destructive/10 text-destructive"
          )}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          {feedback.type === "auth" && (
            <Link to="/login">
              <Button size="sm" variant="default">Log In</Button>
            </Link>
          )}
        </div>
      )}

      {/* Categories */}
      <div className="flex flex-wrap gap-2 justify-center">
        <Badge 
          variant={selectedCategory === null ? "default" : "outline"}
          className="cursor-pointer px-4 py-1.5 text-sm hover:scale-105 transition-transform"
          onClick={() => setSelectedCategory(null)}
        >
          All Assets
        </Badge>
        {categories.map(cat => (
          <Badge 
            key={cat}
            variant={selectedCategory === cat ? "default" : "outline"}
            className="cursor-pointer px-4 py-1.5 text-sm hover:scale-105 transition-transform"
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </Badge>
        ))}
      </div>
      
      {/* Products Grid */}
      <motion.div 
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        <AnimatePresence mode="popLayout">
          {filteredProducts.map((product) => {
            const isPurchased = purchasedIds.includes(product.id);
            return (
              <motion.div
                key={product.id}
                variants={itemVariants}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
              >
                <Card className={cn(
                  "flex flex-col overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 h-full border-border/50",
                  product.popular ? "border-primary/50 shadow-primary/5" : ""
                )}>
                  {/* Image/Icon Area */}
                  <div className="h-48 relative overflow-hidden flex items-center justify-center p-6 bg-gradient-to-b from-muted/50 to-muted/10 border-b">
                    <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:16px_16px] pointer-events-none" />
                    {product.popular && (
                      <Badge className="absolute top-4 left-4 bg-primary text-primary-foreground">Bestseller</Badge>
                    )}
                    <Badge variant="secondary" className="absolute top-4 right-4 font-mono font-bold tracking-tight">
                      {product.price}
                    </Badge>
                    
                    <div className={cn("w-20 h-20 rounded-2xl flex items-center justify-center relative z-10 shadow-sm", product.bg)}>
                      {product.icon}
                    </div>
                  </div>

                  <CardHeader className="pb-2 flex-grow">
                    <div className="flex items-center justify-between mb-2">
                       <span className={cn("text-xs font-bold uppercase tracking-wider", product.color)}>{product.category}</span>
                    </div>
                    <CardTitle className="text-xl leading-tight">{product.name}</CardTitle>
                    <CardDescription className="text-sm mt-2 leading-relaxed h-[60px] overflow-hidden text-ellipsis line-clamp-3">
                      {product.description}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="mt-auto pt-4 pb-6">
                    <Button 
                      className={cn("w-full h-11 font-semibold", isPurchased ? "bg-green-500/10 text-green-600 hover:bg-green-500/20" : "")} 
                      variant={isPurchased ? "secondary" : "default"}
                      disabled={isPurchased || loadingId === product.id}
                      onClick={() => handlePurchase(product)}
                    >
                      {isPurchased ? (
                        <><CheckCircle2 className="w-4 h-4 mr-2" /> Owned</>
                      ) : loadingId === product.id ? (
                        <div className="flex items-center gap-2">
                           <div className="w-4 h-4 border-2 border-background border-t-transparent rounded-full animate-spin" />
                           Processing...
                        </div>
                      ) : (
                        <><ShoppingCart className="w-4 h-4 mr-2" /> Purchase Access</>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>
      
      {filteredProducts.length === 0 && (
         <div className="text-center py-20 text-muted-foreground">
            No products found for this category.
         </div>
      )}
    </div>
  );
}

