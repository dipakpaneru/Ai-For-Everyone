// src/data/curatedData.ts

export interface Prompt {
  id: string;
  title: string;
  text: string;
  category: string;
  industry: string;
}

export interface IndustryFAQ {
  question: string;
  answer: string;
}

export interface Industry {
  id: string;
  name: string;
  description: string;
  icon: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  localContext: string;
  useCases: { title: string; description: string }[];
  faqs: IndustryFAQ[];
}

export const INDUSTRIES: Industry[] = [
  {
    id: "marketing",
    name: "Marketing & SEO",
    description: "Generate copy, optimize for search engines, and create data-driven marketing strategies.",
    icon: "Megaphone",
    seoTitle: "AI for Marketing & SEO in Nepal | Himexa Industry Guide",
    seoDescription: "Discover AI workflows, copywriting prompts, and local SEO automation strategies built for Nepali agencies, creators, and digital marketers.",
    keywords: ["AI marketing Nepal", "AI SEO tools Kathmandu", "copywriting prompts", "digital marketing automation"],
    localContext: "Ideal for Kathmandu digital agencies, e-commerce brands, and Nepali freelancers serving local and international clients.",
    useCases: [
      { title: "Content Creation", description: "Write blog posts, bilingual social media captions, and email newsletters." },
      { title: "SEO & AI Search Optimization", description: "Generate meta descriptions, keyword clusters, FAQ schema, and content outlines." },
      { title: "Market Research", description: "Summarize competitor strategies and analyze customer sentiment across channels." },
      { title: "Omnichannel Strategy", description: "Develop consistent messaging and customer journeys across web, social, and messaging apps." }
    ],
    faqs: [
      {
        question: "How can Nepali marketers use AI for Local SEO?",
        answer: "Marketers can use AI to research location-specific keywords (such as Kathmandu, Pokhara, and Lalitpur), draft structured FAQ schema, optimize Google Business Profile posts, and localize landing pages."
      },
      {
        question: "Which AI prompts work best for agency content pipelines?",
        answer: "Role-based prompts specifying target audience, search intent, heading structure, and call-to-action deliver repeatable, publication-ready drafts."
      }
    ]
  },
  {
    id: "software",
    name: "Software Development",
    description: "Write code, debug complex systems, architect APIs, and automate testing workflows.",
    icon: "Terminal",
    seoTitle: "AI for Software Development & Engineering | Himexa Guide",
    seoDescription: "Accelerate coding, refactoring, debugging, and DevOps with curated AI prompts and developer tools tailored for Nepali software engineers.",
    keywords: ["AI coding tools Nepal", "developer AI prompts", "code review AI", "software engineering automation"],
    localContext: "Built for Nepal's fast-growing IT outsourcing companies, SaaS builders, and full-stack freelance engineers.",
    useCases: [
      { title: "Code Generation", description: "Write boilerplate code, TypeScript interfaces, API routes, and automation scripts." },
      { title: "Refactoring & Review", description: "Analyze code for security flaws, performance bottlenecks, and maintainability." },
      { title: "Debugging & Testing", description: "Diagnose stack traces quickly and generate comprehensive unit and integration tests." }
    ],
    faqs: [
      {
        question: "How do engineering teams safely adopt AI coding assistants?",
        answer: "Use AI for scaffolding, test generation, and code review while keeping human review, strict type checks, and security audits mandatory before merging."
      },
      {
        question: "What are the best free-tier AI tools for student developers in Nepal?",
        answer: "Developers can start with Google Gemini, GitHub Copilot Free, and local open-weights models via Ollama without needing an international dollar card."
      }
    ]
  },
  {
    id: "education",
    name: "Education & Teaching",
    description: "Create lesson plans, differentiate reading materials, and build interactive study guides.",
    icon: "GraduationCap",
    seoTitle: "AI for Education & Teaching in Nepal | Himexa Guide",
    seoDescription: "Explore AI lesson planners, rubric generators, and interactive study prompts helping Nepali teachers, universities, and students learn faster.",
    keywords: ["AI in education Nepal", "teacher AI tools", "lesson plan generator", "EdTech Nepal"],
    localContext: "Designed for K-12 schools, +2 colleges, TU/KU faculty, and self-paced learners across Nepal.",
    useCases: [
      { title: "Curriculum Design", description: "Outline courses, create 45-minute lesson plans, and align learning objectives." },
      { title: "Student Feedback", description: "Generate constructive rubric-based feedback templates for assignments." },
      { title: "Interactive Learning", description: "Design quizzes, spaced-repetition flashcards, and classroom debate prompts." }
    ],
    faqs: [
      {
        question: "How can teachers in Nepal save time with AI without lowering quality?",
        answer: "Teachers can use AI to draft tiered worksheets, lesson outlines, and practice quizzes, then review and adapt examples to local curriculum standards."
      },
      {
        question: "Are there free AI tools suitable for K-12 and university students?",
        answer: "Yes—Himexa's directory tracks hundreds of free-tier tutoring, note-taking, and spaced-repetition tools accessible across smartphones and laptops."
      }
    ]
  },
  {
    id: "healthcare",
    name: "Healthcare",
    description: "Summarize medical literature, draft non-clinical patient education, and streamline documentation.",
    icon: "HeartPulse",
    seoTitle: "AI for Healthcare Documentation & Patient Education | Himexa",
    seoDescription: "Learn responsible AI workflows for clinical note structuring, medical research summaries, and clear patient communication in healthcare.",
    keywords: ["AI healthcare Nepal", "medical documentation AI", "SOAP note prompt", "patient education AI"],
    localContext: "Supports clinics, medical students, and health educators working to improve patient communication across urban and rural Nepal.",
    useCases: [
      { title: "Documentation", description: "Structure raw clinical observations into organized SOAP note drafts for clinician review." },
      { title: "Patient Education", description: "Translate complex medical terminology into clear, empathetic guidance for patients." },
      { title: "Research Summary", description: "Digest long peer-reviewed journals and medical guidelines into actionable briefs." }
    ],
    faqs: [
      {
        question: "Can AI replace clinical diagnosis?",
        answer: "No. AI should only assist with administrative documentation, literature summarization, and educational drafts—licensed medical professionals must verify all clinical decisions."
      }
    ]
  },
  {
    id: "finance",
    name: "Finance & Accounting",
    description: "Analyze financial data, automate spreadsheet formulas, draft executive reports, and model scenarios.",
    icon: "DollarSign",
    seoTitle: "AI for Finance, Banking & Accounting in Nepal | Himexa",
    seoDescription: "Automate Excel formulas, executive financial summaries, and risk scenario modeling with curated AI prompts for bankers and accountants.",
    keywords: ["AI finance Nepal", "Excel AI formulas", "accounting automation", "banking AI workflows"],
    localContext: "Tailored for Nepali commercial banks, audit firms, CA students, and SME finance teams managing NPR cash flow.",
    useCases: [
      { title: "Financial Modeling", description: "Write complex Excel and Google Sheets formulas and scripts for reconciliation." },
      { title: "Report Generation", description: "Summarize quarterly performance and produce crisp stakeholder briefings." },
      { title: "Risk Assessment", description: "Outline cash-flow and operational risks across conservative and growth scenarios." }
    ],
    faqs: [
      {
        question: "How do accountants keep sensitive financial data safe when using AI?",
        answer: "Always anonymize client names, account numbers, and confidential identifiers before pasting figures into cloud AI tools, or use enterprise zero-retention workspaces."
      }
    ]
  },
  {
    id: "google",
    name: "Google AI & Workspace",
    description: "Leverage Gemini, NotebookLM, and Google Workspace AI for team-wide productivity.",
    icon: "Cloud",
    seoTitle: "Google Gemini & Workspace AI Workflows | Himexa Guide",
    seoDescription: "Master Google Gemini in Docs, Gmail, Sheets, and NotebookLM with practical prompts and workflows for teams, students, and founders.",
    keywords: ["Google Gemini Nepal", "NotebookLM study guide", "Workspace AI workflows", "Gemini prompts"],
    localContext: "Accessible directly inside Google accounts widely used by Nepali startups, universities, and remote professionals.",
    useCases: [
      { title: "Gemini in Docs & Gmail", description: "Draft client proposals, polish emails, and summarize long threads instantly." },
      { title: "NotebookLM Research", description: "Upload PDFs and notes to build a grounded, citation-backed research assistant." },
      { title: "Gemini Multimodal Workflows", description: "Analyze documents, codebases, and structured tables in a single workspace." }
    ],
    faqs: [
      {
        question: "Why is NotebookLM popular for students and researchers?",
        answer: "NotebookLM grounds answers strictly in the PDFs, notes, and slides you upload, providing inline citations that minimize hallucination risk."
      }
    ]
  },
  {
    id: "ecommerce",
    name: "E-Commerce & Retail",
    description: "Optimize product catalogs, automate customer support, and increase conversion rates with AI.",
    icon: "ShoppingBag",
    seoTitle: "AI for E-Commerce & Retail SMEs in Nepal | Himexa Guide",
    seoDescription: "Boost online store conversions with AI product descriptions, WhatsApp/Messenger support templates, and inventory forecasting for Nepali retailers.",
    keywords: ["AI ecommerce Nepal", "online store automation", "product description prompts", "retail AI Kathmandu"],
    localContext: "Built for Daraz sellers, Instagram/TikTok shops, Shopify stores, and retail SMEs integrating eSewa, Khalti, and Fonepay.",
    useCases: [
      { title: "Product Catalog SEO", description: "Write search-optimized product titles, feature bullets, and FAQ blocks at scale." },
      { title: "Customer Support Triage", description: "Generate fast, polite responses for order tracking, delivery, and return inquiries." },
      { title: "Bundle & Campaign Copy", description: "Craft Dashain, Tihar, and seasonal promotion offers tailored to local buyers." }
    ],
    faqs: [
      {
        question: "How can small Nepali online shops use AI without expensive software?",
        answer: "Start with AI-generated product descriptions, standardized customer reply templates, and spreadsheet sales summaries—all achievable on free-tier AI tools."
      }
    ]
  },
  {
    id: "tourism",
    name: "Tourism & Hospitality",
    description: "Build custom trekking itineraries, multilingual guest responses, and destination marketing content.",
    icon: "Compass",
    seoTitle: "AI for Tourism, Trekking & Hospitality in Nepal | Himexa",
    seoDescription: "Empower Nepali trekking agencies, hotels, and travel operators with AI itinerary planners, multilingual guest support, and travel SEO guides.",
    keywords: ["AI tourism Nepal", "trekking itinerary AI", "hospitality automation Pokhara", "travel agency prompts"],
    localContext: "Engineered for Kathmandu, Pokhara, Chitwan, and Everest/Annapurna travel agencies, boutique hotels, and tour guides.",
    useCases: [
      { title: "Custom Itinerary Builder", description: "Draft day-by-day trekking and cultural tours adapted to altitude, budget, and season." },
      { title: "Multilingual Guest Concierge", description: "Reply to international travelers fluently in English, French, German, Japanese, and Chinese." },
      { title: "Destination SEO Content", description: "Publish high-ranking route guides, packing checklists, and permit FAQs." }
    ],
    faqs: [
      {
        question: "How can trekking agencies in Nepal win more international bookings with AI?",
        answer: "Agencies can answer inquiries in minutes in the traveler's native language, send polished custom itineraries, and publish SEO-rich route guides."
      }
    ]
  },
  {
    id: "agriculture",
    name: "Agriculture & AgriTech",
    description: "Support crop planning, pest advisory summaries, supply-chain logistics, and market price analysis.",
    icon: "Sprout",
    seoTitle: "AI for Agriculture & AgriTech in Nepal | Himexa Guide",
    seoDescription: "Discover practical AI workflows for crop advisory communication, agri-business planning, and farm-to-market logistics across Nepal.",
    keywords: ["AgriTech Nepal", "AI agriculture workflows", "smart farming prompts", "agri-business Nepal"],
    localContext: "Helps cooperatives, agri-startups, and agricultural educators translate technical advisories into simple, actionable farmer guides.",
    useCases: [
      { title: "Crop & Seasonal Planning", description: "Create clear planting, irrigation, and harvest calendars by elevation and climate zone." },
      { title: "Advisory Localization", description: "Turn dense agricultural extension bulletins into concise SMS and voice scripts." },
      { title: "Supply Chain & Pricing", description: "Track mandi price trends, cold-storage capacity, and wholesale buyer outreach." }
    ],
    faqs: [
      {
        question: "How does AI help agricultural cooperatives in Nepal today?",
        answer: "Cooperatives use AI to summarize weather/pest bulletins, manage member inventory records, and prepare grant or micro-finance proposals quickly."
      }
    ]
  },
  {
    id: "general",
    name: "Everyday Use & Freelancing",
    description: "Write better emails, win freelance proposals, plan schedules, and learn new skills faster.",
    icon: "Globe",
    seoTitle: "Everyday AI Productivity & Freelancing Guide | Himexa",
    seoDescription: "Use practical AI prompts for emails, Upwork/Fiverr proposals, daily planning, and personal skill building on Himexa.",
    keywords: ["AI freelancing Nepal", "everyday AI prompts", "Upwork AI proposal", "personal productivity AI"],
    localContext: "Designed for students, job seekers, and independent freelancers scaling global income from Nepal.",
    useCases: [
      { title: "Professional Communication", description: "Draft polished emails, cover letters, and client follow-up messages." },
      { title: "Freelance Proposals", description: "Structure persuasive, tailored client proposals and project scopes in minutes." },
      { title: "Personal Planning", description: "Create weekly study schedules, travel itineraries, and habit trackers." }
    ],
    faqs: [
      {
        question: "What is the fastest way for a beginner to start using AI daily?",
        answer: "Pick two recurring tasks—such as drafting emails or summarizing reading notes—and practice structured Role + Task + Context + Format prompts."
      }
    ]
  }
];

export const PROMPTS: Prompt[] = [
  // Marketing
  {
    id: "mkt-1",
    title: "SEO Blog Post Outline",
    text: "Create a detailed SEO-optimized blog post outline about [Topic] targeting [Target Audience] in [Location]. Include search intent, H1/H2/H3 structure, semantic keywords, an FAQ section for AI search snippets, and a clear call to action.",
    category: "Content Creation",
    industry: "marketing"
  },
  {
    id: "mkt-2",
    title: "Social Media Hook Generator",
    text: "Write 5 catchy hooks for a short-form video or thread about [Topic]. Make them attention-grabbing, spark curiosity, and encourage viewers to save and share the post.",
    category: "Social Media",
    industry: "marketing"
  },
  {
    id: "mkt-3",
    title: "Omnichannel Campaign Strategy",
    text: "Design a comprehensive omnichannel marketing campaign for [Product/Service]. Outline the customer journey across email, social media, WhatsApp/Viber, and website touchpoints with measurable KPIs.",
    category: "Strategy",
    industry: "marketing"
  },
  // Software
  {
    id: "sw-1",
    title: "Explain Complex Architecture",
    text: "Explain [Technology/Concept, e.g., Kubernetes] to me as if I am a junior developer. Use simple analogies and give a practical, real-world example of when to use it.",
    category: "Learning",
    industry: "software"
  },
  {
    id: "sw-2",
    title: "Security & Performance Code Review",
    text: "Review the following code block. Identify security vulnerabilities, edge-case bugs, and performance improvements. Then provide the refactored code.\n\n[Insert Code Here]",
    category: "Code Review",
    industry: "software"
  },
  {
    id: "sw-3",
    title: "Write & Explain Regex",
    text: "Write a Regular Expression that matches [Describe what you want to match]. Explain how each token works and include 3 matching and 3 non-matching test cases.",
    category: "Coding",
    industry: "software"
  },
  // Education
  {
    id: "edu-1",
    title: "Lesson Plan Generator",
    text: "Create a 45-minute lesson plan for [Grade Level] students about [Topic]. Include learning objectives, an engaging hook, the main classroom activity, and a quick exit-ticket assessment.",
    category: "Planning",
    industry: "education"
  },
  {
    id: "edu-2",
    title: "Simplify Complex Concept",
    text: "Explain [Complex Topic, e.g., Neural Networks] to a 12-year-old using an analogy involving everyday objects, followed by 3 quick comprehension questions.",
    category: "Teaching",
    industry: "education"
  },
  // Healthcare
  {
    id: "hc-1",
    title: "SOAP Note Drafter",
    text: "Convert the following anonymized raw notes and observations into a structured SOAP (Subjective, Objective, Assessment, Plan) draft for clinician review.\n\n[Insert Anonymized Notes Here]",
    category: "Documentation",
    industry: "healthcare"
  },
  {
    id: "hc-2",
    title: "Patient-Friendly Explanation",
    text: "Translate the following medical explanation into simple, empathetic, jargon-free language that a patient and their family can easily understand and follow.\n\n[Insert Text Here]",
    category: "Communication",
    industry: "healthcare"
  },
  // Finance
  {
    id: "fin-1",
    title: "Excel & Sheets Formula Builder",
    text: "Write an Excel or Google Sheets formula that accomplishes the following: [Describe calculation]. Explain how each function works step-by-step and note common errors to avoid.",
    category: "Data Analysis",
    industry: "finance"
  },
  {
    id: "fin-2",
    title: "Executive Financial Summary",
    text: "Summarize the key takeaways, margin drivers, risks, and action items from the following financial report draft into a concise 1-page executive brief.\n\n[Insert Report Here]",
    category: "Reporting",
    industry: "finance"
  },
  // Google Ecosystem
  {
    id: "goog-1",
    title: "Gemini Meeting Action Extractor",
    text: "Extract all action items, deadlines, and assigned owners from the following meeting transcript. Present the output as a clear markdown table sorted by priority.",
    category: "Productivity",
    industry: "google"
  },
  {
    id: "goog-2",
    title: "NotebookLM Study Guide",
    text: "Based on the uploaded source documents, generate a comprehensive study guide with key definitions, core themes, 10 practice questions, and an answer key.",
    category: "Learning",
    industry: "google"
  },
  // E-Commerce
  {
    id: "ecom-1",
    title: "High-Converting Product Description",
    text: "Act as an e-commerce conversion copywriter. Write an SEO-friendly product title, 5 benefit-led bullet points, a short story paragraph, and 3 buyer FAQs for [Product Name] priced at [Price in NPR/USD] targeting [Audience].",
    category: "Content Creation",
    industry: "ecommerce"
  },
  {
    id: "ecom-2",
    title: "Customer Support Reply Kit",
    text: "Create 5 polite, concise customer support reply templates for an online store in Nepal covering: delivery delay, size exchange, eSewa/Khalti payment confirmation, out-of-stock item, and post-delivery review request.",
    category: "Communication",
    industry: "ecommerce"
  },
  // Tourism
  {
    id: "tour-1",
    title: "Custom Nepal Trekking Itinerary",
    text: "Act as an experienced Nepal travel specialist. Design a [Number]-day itinerary for [Region, e.g., Annapurna Base Camp / Pokhara & Chitwan] for [Traveler Type] with a [Budget Level] budget. Include daily highlights, acclimatization tips, permit checklist, and best season.",
    category: "Planning",
    industry: "tourism"
  },
  {
    id: "tour-2",
    title: "Multilingual Guest Inquiry Reply",
    text: "Write a warm, professional response to an international traveler asking about [Tour/Hotel Package] in [Language]. Clearly state inclusions, booking steps, and local highlights while inviting them to confirm dates.",
    category: "Communication",
    industry: "tourism"
  },
  // Agriculture
  {
    id: "agri-1",
    title: "Farmer Advisory Simplifier",
    text: "Rewrite the following technical crop advisory into a clear, step-by-step seasonal checklist suitable for smallholder farmers in [Region/Elevation]. Keep sentences short and practical.\n\n[Insert Advisory Here]",
    category: "Communication",
    industry: "agriculture"
  },
  {
    id: "agri-2",
    title: "Agri-Business Crop Budget Planner",
    text: "Create a structured cost-and-yield planning table for cultivating [Crop] on [Land Area] in Nepal. Include seed, fertilizer, labor, irrigation, harvest, and market-channel assumptions with sensitivity notes.",
    category: "Planning",
    industry: "agriculture"
  },
  // General
  {
    id: "gen-1",
    title: "Winning Freelance Proposal",
    text: "Write a concise, high-trust freelance proposal for [Client Project Description]. Open by mirroring the client's core problem, outline a 3-step execution plan, highlight relevant deliverables, and end with a clear next step.",
    category: "Communication",
    industry: "general"
  },
  {
    id: "gen-2",
    title: "Draft a Difficult Email",
    text: "Write a polite but firm email to [Person/Company] regarding [Issue]. The goal is to [Desired Outcome] while maintaining a professional relationship.",
    category: "Communication",
    industry: "general"
  }
];

export const CATEGORIES = Array.from(new Set(PROMPTS.map(p => p.category))).sort();
