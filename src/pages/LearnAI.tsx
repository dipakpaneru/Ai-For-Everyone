import { useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookOpen, ExternalLink, GraduationCap, Video, FileText, ChevronRight, Lightbulb, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { SEO, buildBreadcrumbSchema, getSiteOrigin } from "../components/SEO";

const COURSES = [
  {
    title: "Google AI Essentials",
    provider: "Grow with Google",
    description: "Learn how to use generative AI tools to help speed up daily tasks, make more informed decisions, and develop new ideas.",
    level: "Beginner",
    type: "Course",
    time: "9 hours",
    link: "https://grow.google/ai",
    icon: GraduationCap,
  },
  {
    title: "Generative AI Learning Path",
    provider: "Google Cloud Skills Boost",
    description: "A curated collection of content to help software developers learn about Generative AI.",
    level: "Intermediate",
    type: "Learning Path",
    time: "Self-paced",
    link: "https://www.cloudskillsboost.google/paths/118",
    icon: Video,
  },
  {
    title: "Introduction to Artificial Intelligence (AI)",
    provider: "Coursera",
    description: "Learn what AI is, its applications and use cases, and how it is transforming our lives.",
    level: "Beginner",
    type: "Course",
    time: "4 weeks",
    link: "https://www.coursera.org/learn/introduction-to-ai",
    icon: BookOpen,
  },
  {
    title: "AI for Everyone",
    provider: "DeepLearning.AI",
    description: "Learn how to navigate the AI-driven world. Understand what AI can (and cannot) do, and how to spot opportunities to apply AI to problems in your own organization.",
    level: "Beginner",
    type: "Course",
    time: "4 weeks",
    link: "https://www.coursera.org/learn/ai-for-everyone",
    icon: Lightbulb,
  },
  {
    title: "ChatGPT Prompt Engineering for Developers",
    provider: "DeepLearning.AI",
    description: "A free course by Andrew Ng and Isa Fulford (OpenAI) teaching how to use LLMs to quickly build new and powerful applications.",
    level: "Intermediate",
    type: "Course",
    time: "1.5 hours",
    link: "https://www.deeplearning.ai/short-courses/chatgpt-prompt-engineering-for-developers/",
    icon: FileText,
  }
];

const GLOSSARY = [
  { term: "Artificial Intelligence (AI)", definition: "The theory and development of computer systems able to perform tasks that normally require human intelligence, such as visual perception, speech recognition, and decision-making." },
  { term: "Machine Learning (ML)", definition: "A subset of AI that involves training algorithms to learn from and make predictions or decisions based on data, without being explicitly programmed to do so." },
  { term: "Generative AI", definition: "A type of AI that can create new content, such as text, images, or audio, by learning patterns from existing data." },
  { term: "Large Language Model (LLM)", definition: "A type of ML model trained on vast amounts of text data, designed to understand and generate human-like language (e.g., Gemini, ChatGPT, Claude)." },
  { term: "Prompt Engineering", definition: "The practice of designing and refining inputs (prompts) to guide Generative AI models toward producing desired outputs." },
  { term: "Hallucination", definition: "When an AI model generates false, fabricated, or illogical information presented as fact." },
  { term: "Neural Network", definition: "Computing systems inspired by the biological neural networks that constitute animal brains, used extensively in deep learning." },
  { term: "Tokens", definition: "The basic units of text processed by an LLM. A token can be a word, part of a word, or just a single character." },
];

const PROMPT_TIPS = [
  { title: "Be Specific", desc: "Detail exactly what you want. Instead of 'write a poem', use 'write a 4-line rhyming poem about the ocean'." },
  { title: "Provide Context", desc: "Set the stage. Give the AI a role (e.g., 'Act as an expert historian...')." },
  { title: "Specify Format", desc: "Tell the AI how to format the response (e.g., 'Provide the answer in a bulleted list' or 'Output as a table')." },
  { title: "Iterate", desc: "If the first answer isn't perfect, use follow-up prompts to refine it: 'Make it shorter', 'Use a more professional tone'." },
];

export function LearnAI() {
  const [activeTab, setActiveTab] = useState<"courses" | "glossary" | "prompting">("courses");
  const [enrolledBootcamp, setEnrolledBootcamp] = useState(false);
  const [joinedWaitlist, setJoinedWaitlist] = useState(false);
  const origin = getSiteOrigin();

  const learnJsonLd = [
    buildBreadcrumbSchema(origin, [
      { name: "Home", path: "/" },
      { name: "Learn AI", path: "/learn-ai" },
    ]),
    {
      "@type": "ItemList",
      name: "Himexa AI Courses & Bootcamps",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          item: {
            "@type": "Course",
            name: "Himexa Learn: Practical AI Bootcamp",
            description: "Bilingual Nepali and English practical AI bootcamp covering prompting and workflow automation with eSewa and Khalti payment support.",
            provider: { "@id": `${origin}/#organization` },
            inLanguage: ["en", "ne"],
            offers: {
              "@type": "Offer",
              price: "1999",
              priceCurrency: "NPR",
              availability: "https://schema.org/InStock",
            },
          },
        },
        {
          "@type": "ListItem",
          position: 2,
          item: {
            "@type": "Course",
            name: "Advanced Cohort / Specialized AI Tracks",
            description: "8-week specialized AI implementation cohort for freelancers, SMEs, and developers in Nepal with 1-on-1 mentorship.",
            provider: { "@id": `${origin}/#organization` },
            inLanguage: ["en", "ne"],
            offers: {
              "@type": "Offer",
              price: "4999",
              priceCurrency: "NPR",
              availability: "https://schema.org/PreOrder",
            },
          },
        },
        ...COURSES.map((course, idx) => ({
          "@type": "ListItem",
          position: idx + 3,
          item: {
            "@type": "Course",
            name: course.title,
            description: course.description,
            url: course.link,
            provider: { "@type": "Organization", name: course.provider },
          },
        })),
      ],
    },
    {
      "@type": "DefinedTermSet",
      name: "Himexa Artificial Intelligence Glossary",
      url: `${origin}/learn-ai`,
      hasDefinedTerm: GLOSSARY.map((item) => ({
        "@type": "DefinedTerm",
        name: item.term,
        description: item.definition,
      })),
    },
  ];

  return (
    <div className="max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
      <SEO
        title="Learn AI Courses, Bootcamps & Glossary | Himexa Nepal"
        description="Master AI in Nepal with bilingual English/Nepali bootcamps (NPR 1,999), free global AI courses, a complete AI glossary, and prompt engineering guides."
        keywords={[
          "Learn AI Nepal",
          "AI course Kathmandu",
          "Nepali AI bootcamp",
          "Prompt engineering tutorial",
          "AI glossary",
          "eSewa Khalti AI course",
        ]}
        jsonLd={learnJsonLd}
      />
      <div className="mb-10 text-center max-w-2xl mx-auto space-y-4">
        <h1 className="text-3xl md:text-5xl font-bold tracking-tight">Learn AI</h1>
        <p className="text-lg text-muted-foreground">
          Master the fundamentals of Artificial Intelligence with curated courses, concepts, and best practices.
        </p>
      </div>

      <div className="flex justify-center mb-8">
        <div className="inline-flex bg-muted p-1 rounded-xl">
          {(["courses", "glossary", "prompting"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8">
        {activeTab === "courses" && (
          <div className="space-y-6">
            <div className="bg-primary/5 rounded-2xl p-6 border flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
              <div className="max-w-xl z-10">
                <Badge variant="default" className="mb-4 bg-primary">Featured Himexa Program</Badge>
                <h2 className="text-2xl font-bold mb-2">Himexa Learn: Practical AI Bootcamp</h2>
                <p className="text-muted-foreground mb-4">
                  Entry-Level AI Practical Bootcamps. Master the basics of prompting and automation for your daily workflows in Nepali & English.
                </p>
                <div className="flex items-center gap-4 mb-6">
                  <div className="text-2xl font-bold text-foreground">NPR 1,999</div>
                  <Badge variant="outline" className="border-green-500/50 text-green-500 bg-green-500/10">Bilingual (EN/NP)</Badge>
                </div>
                {enrolledBootcamp ? (
                  <div className="inline-flex items-center gap-2 rounded-md border border-green-500/30 bg-green-500/10 px-4 py-2 text-sm font-semibold text-green-700 dark:text-green-400">
                    <CheckCircle2 className="w-4 h-4" /> Enrollment Request Recorded — Check Dashboard
                  </div>
                ) : (
                  <Button
                    onClick={() => setEnrolledBootcamp(true)}
                    className="h-10 px-8"
                  >
                    Enroll via eSewa/Khalti <ChevronRight className="ml-2 w-4 h-4" />
                  </Button>
                )}
              </div>
              <div className="hidden md:flex relative z-10 w-48 h-48 bg-background border rounded-2xl shadow-xl items-center justify-center -rotate-6 transition-transform hover:rotate-0">
                <GraduationCap className="w-20 h-20 text-primary opacity-80" />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mt-8">
              <motion.div
                 initial={{ opacity: 0, y: 10 }}
                 animate={{ opacity: 1, y: 0 }}
                 transition={{ delay: 0 }}
              >
                  <Card className="h-full flex flex-col transition-all border-primary/40 bg-primary/5 shadow-sm">
                    <CardHeader className="pb-4">
                      <div className="flex justify-between items-start mb-2">
                        <Badge variant="default" className="font-normal bg-foreground text-background">Himexa Cohort</Badge>
                        <GraduationCap className="w-5 h-5 text-primary" />
                      </div>
                      <CardTitle className="text-xl">Advanced Cohort / Specialized Tracks</CardTitle>
                      <CardDescription className="font-medium text-primary">Himexa Institute</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1">
                      <p className="text-sm text-foreground/80 mb-6 line-clamp-3">
                        Deep dive into specialized AI implementation for Freelancers, SMEs, and Developers. Includes 1-on-1 mentorship and capstone projects.
                      </p>
                      
                      <div className="flex items-center gap-4 text-xs font-medium text-foreground/70 mt-auto mb-4">
                        <span className="flex items-center gap-1.5 bg-background px-2.5 py-1 rounded-md border">
                          <BookOpen className="w-3.5 h-3.5" /> Advanced
                        </span>
                        <span className="flex items-center gap-1.5 bg-background px-2.5 py-1 rounded-md border">
                          <FileText className="w-3.5 h-3.5" /> 8 Weeks
                        </span>
                      </div>
                      <div className="text-xl font-bold">NPR 4,999</div>
                    </CardContent>
                    <div className="p-6 pt-0 mt-auto">
                      {joinedWaitlist ? (
                        <div className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-green-500/30 bg-green-500/10 px-4 py-2.5 text-sm font-semibold text-green-700 dark:text-green-400">
                          <CheckCircle2 className="w-4 h-4" /> Added to Cohort Waitlist
                        </div>
                      ) : (
                        <Button
                          onClick={() => setJoinedWaitlist(true)}
                          className="w-full"
                        >
                          Join Cohort Waitlist <ChevronRight className="w-4 h-4 ml-1" />
                        </Button>
                      )}
                    </div>
                  </Card>
              </motion.div>

              {COURSES.map((course, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: (i + 1) * 0.1 }}
                >
                  <Card className="h-full flex flex-col transition-all hover:bg-accent/10 hover:border-primary/30">
                    <CardHeader className="pb-4">
                      <div className="flex justify-between items-start mb-2">
                        <Badge variant="outline" className="font-normal">{course.type}</Badge>
                        <course.icon className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <CardTitle className="text-xl">{course.title}</CardTitle>
                      <CardDescription className="font-medium text-foreground">{course.provider}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1">
                      <p className="text-sm text-muted-foreground mb-6 line-clamp-3">
                        {course.description}
                      </p>
                      
                      <div className="flex items-center gap-4 text-xs font-medium text-muted-foreground mt-auto">
                        <span className="flex items-center gap-1.5 bg-muted px-2.5 py-1 rounded-md">
                          <BookOpen className="w-3.5 h-3.5" /> {course.level}
                        </span>
                        <span className="flex items-center gap-1.5 bg-muted px-2.5 py-1 rounded-md">
                          <FileText className="w-3.5 h-3.5" /> {course.time}
                        </span>
                      </div>
                    </CardContent>
                    <div className="p-6 pt-0 mt-auto">
                      <a 
                        href={course.link} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex w-full items-center justify-between rounded-md border bg-background px-4 py-2.5 text-sm font-medium hover:bg-muted transition-colors"
                      >
                        View Course <ExternalLink className="w-4 h-4 ml-2 opacity-50" />
                      </a>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "glossary" && (
          <div className="grid gap-4 max-w-4xl mx-auto">
            {GLOSSARY.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card>
                  <CardContent className="p-6 flex gap-4">
                    <div className="mt-1">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <BookOpen className="w-4 h-4 text-primary" />
                      </div>
                    </div>
                    <div>
                      <h3 className="font-bold text-lg mb-1">{item.term}</h3>
                      <p className="text-muted-foreground text-sm leading-relaxed">{item.definition}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {activeTab === "prompting" && (
          <div className="max-w-4xl mx-auto">
            <Card className="mb-8 border-primary/20 shadow-md">
              <CardContent className="p-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Lightbulb className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">The Art of Prompt Engineering</h2>
                    <p className="text-muted-foreground">Learn how to communicate effectively with AI models.</p>
                  </div>
                </div>
                
                <div className="grid sm:grid-cols-2 gap-6 mt-8">
                  {PROMPT_TIPS.map((tip, i) => (
                    <div key={i} className="bg-muted/50 p-5 rounded-xl border">
                      <h3 className="font-bold flex items-center gap-2 mb-2">
                        <span className="bg-primary text-primary-foreground w-6 h-6 rounded-md flex items-center justify-center text-xs">
                          {i + 1}
                        </span>
                        {tip.title}
                      </h3>
                      <p className="text-sm text-muted-foreground">{tip.desc}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <h3 className="text-xl font-bold mb-4 mt-10">Anatomy of a Perfect Prompt</h3>
            <div className="border rounded-xl bg-card overflow-hidden">
              <div className="bg-muted px-6 py-3 border-b flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
                <span className="text-xs font-mono ml-4 text-muted-foreground">user-prompt.txt</span>
              </div>
              <div className="p-6 font-mono text-sm leading-relaxed">
                <span className="text-blue-500 dark:text-blue-400 font-bold">Act as</span> an expert marketing copywriter. <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded ml-1">(Role)</span>
                <br /><br />
                <span className="text-green-500 dark:text-green-400 font-bold">Write</span> a 3-paragraph email newsletter about our new AI product feature. <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded ml-1">(Task)</span>
                <br /><br />
                <span className="text-purple-500 dark:text-purple-400 font-bold">Our audience</span> consists of small business owners who are not very technical. <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded ml-1">(Context)</span>
                <br /><br />
                <span className="text-orange-500 dark:text-orange-400 font-bold">Format</span> the output with a catchy subject line, clear headings, and bullet points for the main benefits. Use a professional but friendly tone. <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded ml-1">(Format & Tone)</span>
              </div>
            </div>
            
            <div className="mt-8 flex justify-center">
              <Link 
                to="/ai-prompts" 
                className="inline-flex items-center justify-center rounded-md border border-input bg-background px-6 py-3 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                Browse Prompt Library <ChevronRight className="ml-2 w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
