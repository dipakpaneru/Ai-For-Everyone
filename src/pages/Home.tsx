import { ArrowRight, Sparkles, BookOpen, Layers, Zap, Users, Globe, Code, ShieldCheck, ChevronRight, MessageSquare, Library, LayoutDashboard, Briefcase, FileType, HelpCircle, Search } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { motion, Variants } from "framer-motion";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AIHelper } from "@/components/AIHelper";
import { SEO, getSiteOrigin } from "@/src/components/SEO";
import { EDUCATION_TOOLS } from "@/src/data/educationTools";
import { INDUSTRIES } from "@/src/data/curatedData";
import { NEWS_ARTICLES } from "@/src/data/newsData";

const buildHomeFaqs = (toolCount: number, industryCount: number) => [
  {
    question: "What is Himexa?",
    answer:
      `Himexa is Nepal's AI ecosystem platform built in Kathmandu for students, freelancers, creators, educators, and SMEs across Nepal and South Asia. It brings together ${toolCount}+ curated AI tools, ${industryCount} industry playbooks, bilingual courses, prompt templates, AI newsroom briefings, a creator marketplace, and a Gemini-powered AI copilot.`
  },
  {
    question: "Can I enroll in Himexa AI courses in Nepal using eSewa or Khalti?",
    answer:
      "Yes. Himexa is built specifically for local accessibility in Nepal, supporting eSewa, Khalti, Fonepay, and local bank payments without requiring an international USD card. Entry bootcamps start at NPR 1,999."
  },
  {
    question: "How does Himexa help Nepali SMEs, freelancers, and students adopt AI?",
    answer:
      "Himexa removes fragmented YouTube learning and language barriers by providing structured bilingual pathways, industry-specific prompt blueprints for marketing, software, e-commerce, tourism, education, and agriculture, plus a searchable directory of free-tier and local-friendly AI software."
  },
  {
    question: "Is the Himexa AI Tools Directory and Prompt Library free to browse?",
    answer:
      `Yes. Anyone can search and filter all ${toolCount}+ AI tools (including News & Journalism AI tools and 2026 Frontier models), browse all ${industryCount} industry guides, copy prompts from the Prompt Library, and practice with Spaced Repetition flashcards for free.`
  }
];

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "tween", duration: 0.5 } }
};

export function Home() {
  const [searchParams] = useSearchParams();
  const message = searchParams.get("message");
  const origin = getSiteOrigin();
  const toolCount = EDUCATION_TOOLS.length;
  const industryCount = INDUSTRIES.length;
  const countryCount = new Set(
    EDUCATION_TOOLS.map((t) => t.origin).filter((o): o is string => Boolean(o && o !== "Global"))
  ).size;
  const homeFaqs = buildHomeFaqs(toolCount, industryCount);
  const latestNews = NEWS_ARTICLES.slice(0, 3);

  const modules = [
    { title: "Edu Search", path: "/education-search", desc: "Google & official academic search (ERIC .gov, arXiv, DOI, textbooks).", icon: <Search className="w-5 h-5 text-sky-500" />, bg: "bg-sky-500/10", color: "text-sky-500" },
    { title: "Learn AI", path: "/learn-ai", desc: "Structured, real-world bilingual AI cohort bootcamps.", icon: <BookOpen className="w-5 h-5 text-blue-500" />, bg: "bg-blue-500/10", color: "text-blue-500" },
    { title: "AI Tools", path: "/ai-tools", desc: `Directory of ${toolCount}+ AI tools covering all workflows.`, icon: <Layers className="w-5 h-5 text-indigo-500" />, bg: "bg-indigo-500/10", color: "text-indigo-500" },
    { title: "Marketplace", path: "/ai-marketplace", desc: "Buy & sell premium prompts, agents, and templates.", icon: <Zap className="w-5 h-5 text-yellow-500" />, bg: "bg-yellow-500/10", color: "text-yellow-500" },
    { title: "Industry AI", path: "/ai-industries", desc: `Pre-built AI playbooks across ${industryCount} core industries.`, icon: <Briefcase className="w-5 h-5 text-emerald-500" />, bg: "bg-emerald-500/10", color: "text-emerald-500" },
    { title: "Prompt Library", path: "/ai-prompts", desc: "Ready-to-use prompt blueprints for peak efficiency.", icon: <Library className="w-5 h-5 text-rose-500" />, bg: "bg-rose-500/10", color: "text-rose-500" },
    { title: "AI News", path: "/ai-news", desc: "Official RSS auto-updated AI news, tools, and Nepal briefings.", icon: <Globe className="w-5 h-5 text-cyan-500" />, bg: "bg-cyan-500/10", color: "text-cyan-500" },
    { title: "Community", path: "/ai-community", desc: "A vibrant network of AI enthusiasts and professionals.", icon: <Users className="w-5 h-5 text-orange-500" />, bg: "bg-orange-500/10", color: "text-orange-500" },
    { title: "Ask Copilot", path: "/ai-copilot", desc: "Direct access to our advanced Gemini-powered assistant.", icon: <MessageSquare className="w-5 h-5 text-purple-500" />, bg: "bg-purple-500/10", color: "text-purple-500" },
    { title: "Spaced Repetition", path: "/ai-flashcards", desc: "Master prompt engineering with science-backed learning.", icon: <FileType className="w-5 h-5 text-pink-500" />, bg: "bg-pink-500/10", color: "text-pink-500" },
    { title: "Dashboard", path: "/dashboard", desc: "Your personal center for learning progress and saved assets.", icon: <LayoutDashboard className="w-5 h-5 text-primary" />, bg: "bg-primary/10", color: "text-primary" },
  ];

  return (
    <div className="flex flex-col gap-24 pb-20 font-sans">
      <SEO
        title="Himexa – Nepal's AI Ecosystem, Tools Directory & Learning Hub"
        description={`Explore ${toolCount}+ AI tools, ${industryCount} industry guides, bilingual courses, prompt templates, and a Gemini AI copilot built for Nepal and South Asia.`}
        keywords={[
          "Himexa",
          "AI tools Nepal",
          "learn AI Kathmandu",
          "Nepal AI platform",
          "AI courses eSewa Khalti",
          "prompt library",
          "AI for Nepali SMEs",
          "Gemini AI copilot",
        ]}
        jsonLd={[
          {
            "@type": "WebApplication",
            "@id": `${origin}/#webapp`,
            name: "Himexa",
            url: origin,
            applicationCategory: "EducationalApplication",
            operatingSystem: "All",
            description: `Nepal's AI ecosystem platform with ${toolCount}+ curated AI tools, ${industryCount} industry playbooks, bilingual courses, and a Gemini AI copilot.`,
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "NPR",
            },
          },
          {
            "@type": "FAQPage",
            mainEntity: homeFaqs.map((faq) => ({
              "@type": "Question",
              name: faq.question,
              acceptedAnswer: {
                "@type": "Answer",
                text: faq.answer,
              },
            })),
          },
        ]}
      />
      {/* Hero Section */}
      <section className="relative pt-24 pb-20 md:pt-36 md:pb-32 overflow-hidden border-b border-border/40">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />
        
        <div className="absolute top-0 right-0 -mr-40 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-40 left-0 -ml-40 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative z-10 max-w-6xl mx-auto px-4 md:px-6">
          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            animate="show"
            className="flex flex-col items-center text-center max-w-4xl mx-auto"
          >
            <motion.div variants={item}>
              <Link to="/product-blueprint" className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/50 border border-border text-sm font-medium hover:bg-secondary transition-colors mb-8 backdrop-blur-md">
                <Sparkles className="w-4 h-4 text-primary" />
                <span className="text-muted-foreground mr-1">The Complete AI Productivity Ecosystem</span>
                <span className="w-px h-3 bg-border" />
                <span className="text-foreground flex items-center">Discover <ChevronRight className="w-3 h-3 ml-1" /></span>
              </Link>
            </motion.div>
            
            <motion.h1 variants={item} className="text-5xl sm:text-6xl md:text-8xl font-bold tracking-tighter mb-8 leading-[1.05] text-balance">
              Building the <span className="text-transparent bg-clip-text bg-gradient-to-br from-foreground to-foreground/60">AI Future</span><br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-primary/80 to-indigo-500 text-4xl sm:text-5xl md:text-7xl pt-2 block">For the Modern Web</span>
            </motion.h1>
            
            <motion.p variants={item} className="text-lg md:text-xl text-muted-foreground leading-relaxed mb-10 max-w-2xl text-balance">
              Bridging the digital readiness gap with interactive AI education, localized curated tools, and a transactional creator marketplace. Join <strong className="text-foreground font-semibold">400,000+</strong> learners scaling their workflows today.
            </motion.p>
            
            <motion.div variants={item} className="flex flex-col sm:flex-row gap-3 items-center justify-center w-full sm:w-auto">
              <Link to="/education-search" className={cn(buttonVariants({ size: "lg" }), "rounded-full px-8 h-12 md:h-14 md:text-base md:px-9 font-semibold w-full sm:w-auto shadow-xl shadow-primary/20 transition-all hover:scale-[1.02]")}>
                <Search className="mr-2 w-4 h-4" /> Official Edu Search
              </Link>
              <Link to="/ai-tools" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "rounded-full px-8 h-12 md:h-14 md:text-base md:px-9 font-semibold border-border bg-background/50 backdrop-blur-sm hover:bg-muted w-full sm:w-auto transition-all")}>
                <Layers className="mr-2 w-4 h-4" /> Explore AI Tools
              </Link>
              <Link to="/learn-ai" className={cn(buttonVariants({ variant: "ghost", size: "lg" }), "rounded-full px-6 h-12 md:h-14 md:text-base font-semibold w-full sm:w-auto")}>
                Start Learning <ArrowRight className="ml-2 w-4 h-4"/>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Traction Metrics - Clean Utility Style */}
      <section className="max-w-6xl mx-auto w-full px-4 md:px-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-px bg-border/50 rounded-3xl overflow-hidden border border-border"
        >
           <div className="bg-card p-8 md:p-10 flex flex-col justify-center items-center text-center">
              <div className="text-4xl md:text-5xl font-light tracking-tight text-foreground mb-2">400K<span className="text-primary">+</span></div>
              <div className="text-xs text-muted-foreground font-semibold uppercase tracking-widest mt-2">Community Reach</div>
           </div>
           <div className="bg-card p-8 md:p-10 flex flex-col justify-center items-center text-center">
              <div className="text-4xl md:text-5xl font-light tracking-tight text-foreground mb-2">{toolCount}<span className="text-primary">+</span></div>
              <div className="text-xs text-muted-foreground font-semibold uppercase tracking-widest mt-2">Curated Tools</div>
           </div>
           <div className="bg-card p-8 md:p-10 flex flex-col justify-center items-center text-center">
              <div className="text-4xl md:text-5xl font-light tracking-tight text-foreground mb-2">{industryCount}</div>
              <div className="text-xs text-muted-foreground font-semibold uppercase tracking-widest mt-2">Industries</div>
           </div>
           <div className="bg-card p-8 md:p-10 flex flex-col justify-center items-center text-center bg-gradient-to-br from-primary/5 to-transparent">
              <div className="text-4xl md:text-5xl font-light tracking-tight text-primary mb-2">{countryCount}<span className="text-foreground">+</span></div>
              <div className="text-xs text-foreground font-semibold uppercase tracking-widest mt-2">Countries Covered</div>
           </div>
        </motion.div>
      </section>

      {/* Core Ecosystem Modules - Unified Grid */}
      <section className="max-w-6xl mx-auto w-full px-4 md:px-6">
        <div className="mb-12 md:w-2/3">
          <Badge variant="outline" className="mb-4">Platform Architecture</Badge>
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">Eleven unified nodes. <br className="hidden md:block"/>One seamless ecosystem.</h2>
          <p className="text-lg text-muted-foreground max-w-2xl">We've broken down the complex AI landscape into specialized, actionable environments designed for maximum utility and monetization.</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {modules.map((mod, idx) => (
            <Link key={idx} to={mod.path} className="group block h-full">
              <Card className="h-full border-border hover:border-primary/50 transition-all duration-300 hover:shadow-lg bg-card overflow-hidden hover:-translate-y-1">
                <CardContent className="p-6 flex flex-col h-full">
                  <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-5 transition-transform group-hover:scale-110", mod.bg)}>
                    {mod.icon}
                  </div>
                  <h3 className="text-lg font-bold mb-2 tracking-tight group-hover:text-primary transition-colors">{mod.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed mb-4 flex-grow">
                    {mod.desc}
                  </p>
                  <div className={cn("text-xs font-semibold flex items-center mt-auto", mod.color)}>
                    Explore <ArrowRight className="w-3 h-3 ml-1 opacity-0 -translate-x-2 transition-all group-hover:opacity-100 group-hover:translate-x-0" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Split Section - Try AI Assistant (SaaS Layout) */}
      <section className="max-w-6xl mx-auto w-full px-4 md:px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center p-2 rounded-[2.5rem] bg-card border shadow-sm">
          <div className="p-10 lg:pl-16 space-y-8">
            <div>
              <Badge variant="secondary" className="px-3 py-1 text-xs font-semibold tracking-widest uppercase mb-6 bg-primary/10 text-primary border-primary/20">Built-in Intelligence</Badge>
              <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight mb-6 leading-tight">Your Dedicated <br/>AI Copilot</h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Experience the power of Google Gemini directly within your dashboard. Ask questions about courses, generate prompt templates, or get guided workflows instantly.
              </p>
            </div>
            
            <div className="space-y-6 pt-2">
              <div className="flex items-start gap-4">
                <div className="mt-1 flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 shrink-0">
                  <Code className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h4 className="text-lg font-semibold mb-1">Context-Aware Assistance</h4>
                  <p className="text-muted-foreground">The AI understands your immediate context and suggests exact, actionable workflows.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="mt-1 flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 shrink-0">
                  <ShieldCheck className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h4 className="text-lg font-semibold mb-1">Safe & Sandboxed</h4>
                  <p className="text-muted-foreground">Practice complex prompting in a secure, isolated environment before deploying.</p>
                </div>
              </div>
            </div>
            
            <div className="pt-4">
              <Link to="/ai-copilot" className={cn(buttonVariants({ variant: "default", size: "lg" }), "rounded-full px-8")}>
                Open Copilot <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </div>
          </div>
          
          <div className="relative p-4 md:p-8 lg:p-10 h-full min-h-[500px]">
            <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-indigo-500/5 rounded-r-[2rem] lg:rounded-r-[2.25rem] -z-10" />
            <div className="sticky top-10 border border-border/50 rounded-2xl shadow-2xl bg-background/95 backdrop-blur-xl overflow-hidden h-[500px] flex flex-col transform lg:-translate-x-12 transition-transform hover:-translate-y-1">
               <div className="bg-muted px-4 py-3 border-b flex items-center gap-2">
                 <div className="w-3 h-3 rounded-full bg-[#ff5f56]"></div>
                 <div className="w-3 h-3 rounded-full bg-[#ffbd2e]"></div>
                 <div className="w-3 h-3 rounded-full bg-[#27c93f]"></div>
                 <div className="ml-4 text-xs font-mono text-muted-foreground flex-1 text-center">himexa-copilot</div>
               </div>
               <div className="flex-1 overflow-hidden relative">
                 <AIHelper initialMessage={message} />
               </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Latest AI News & Tool Briefings */}
      <section className="max-w-6xl mx-auto w-full px-4 md:px-6" aria-labelledby="himexa-news-heading">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <Badge variant="outline" className="px-3 py-1 text-xs uppercase tracking-widest">
              Himexa Media · 2026 Briefings
            </Badge>
            <h2 id="himexa-news-heading" className="text-3xl md:text-4xl font-bold tracking-tight">
              Latest AI News &amp; Tool Breakdowns
            </h2>
            <p className="text-muted-foreground max-w-2xl">
              Fresh reporting on Nepal AI adoption, journalism &amp; fact-checking AI tools, and 2026 frontier models.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/ai-tools?category=AI%20News%2C%20Journalism%20%26%20Media%20Intelligence"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "rounded-full")}
            >
              News AI Tools
            </Link>
            <Link
              to="/ai-news"
              className={cn(buttonVariants({ variant: "default", size: "sm" }), "rounded-full")}
            >
              All AI News <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Link>
          </div>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {latestNews.map((article) => (
            <Link key={article.slug} to={`/ai-news/${article.slug}`} className="group block h-full">
              <Card className="h-full border-border/60 hover:border-primary/50 hover:shadow-md transition-all flex flex-col">
                <CardContent className="p-6 flex flex-col flex-1 gap-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                    <Badge variant="secondary" className="text-[10px]">{article.category}</Badge>
                    <time dateTime={article.datePublished}>{article.displayDate}</time>
                  </div>
                  <h3 className="font-bold text-lg leading-snug group-hover:text-primary transition-colors">
                    {article.title}
                  </h3>
                  <p className="text-sm text-muted-foreground line-clamp-3 flex-1">
                    {article.desc}
                  </p>
                  <div className="text-xs font-semibold text-primary flex items-center pt-2">
                    Read Story <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Local & AI Search FAQ Section (AEO / GEO) */}
      <section className="max-w-5xl mx-auto w-full px-4 md:px-6" aria-labelledby="himexa-faq-heading">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
          <Badge variant="outline" className="px-3 py-1 text-xs uppercase tracking-widest">
            Nepal &amp; South Asia AI Guide
          </Badge>
          <h2 id="himexa-faq-heading" className="text-3xl md:text-4xl font-bold tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-muted-foreground">
            Direct answers on learning AI in Nepal, local wallet payments, SME automation, and Himexa's free tools directory.
          </p>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {homeFaqs.map((faq, idx) => (
            <Card key={idx} className="border-border/60 bg-card">
              <CardContent className="p-6 space-y-2">
                <h3 className="font-semibold text-base flex items-start gap-2 text-foreground">
                  <HelpCircle className="w-4 h-4 text-primary shrink-0 mt-1" />
                  <span>{faq.question}</span>
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed pl-6">
                  {faq.answer}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA Footer Section */}
      <section className="max-w-5xl mx-auto w-full px-4 text-center">
        <div className="bg-gradient-to-b from-primary/10 to-transparent border border-primary/20 rounded-[3rem] p-12 md:p-24 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full blur-[100px] -mr-40 -mt-20 pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px] -ml-40 -mb-20 pointer-events-none"></div>
          
          <div className="relative z-10 max-w-3xl mx-auto">
            <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6">Ready to scale <br/>your digital skills?</h2>
            <p className="text-xl text-muted-foreground mb-10">
              Join thousands of creators, freelancers, and SMEs across Kathmandu, Pokhara, and South Asia adopting AI with Himexa.
            </p>
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
              <Link to="/login" className={cn(buttonVariants({ size: "lg" }), "rounded-full px-10 h-14 text-lg shadow-xl shadow-primary/20 transition-transform hover:scale-105")}>
                Create Free Account
              </Link>
              <Link to="/ai-tools" className={cn(buttonVariants({ variant: "ghost", size: "lg" }), "rounded-full px-8 h-14 text-lg hover:bg-primary/10")}>
                Browse Tools Free
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
