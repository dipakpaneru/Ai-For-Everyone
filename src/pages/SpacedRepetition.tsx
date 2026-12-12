import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, XCircle, RotateCw, BrainCircuit, ArrowRight, Trophy } from "lucide-react";
import { SEO, buildBreadcrumbSchema, getSiteOrigin } from "../components/SEO";

interface Flashcard {
  question: string;
  answer: string;
}

interface Deck {
  id: number;
  title: string;
  description: string;
  items: Flashcard[];
}

const DECKS: Deck[] = [
  {
    id: 1,
    title: "Prompt Fundamentals",
    description: "Core building blocks for reliable, structured AI responses.",
    items: [
      {
        question: 'What is the "System Prompt" and why is it critical?',
        answer:
          "A system prompt defines the AI's persistent role, rules, tone, and constraints before any user input. It anchors output quality and keeps responses consistent across turns.",
      },
      {
        question: "What are the four core elements of a high-precision prompt?",
        answer:
          "Role (who the AI acts as), Task (exact action to perform), Context (audience, constraints, background), and Format (table, JSON, bullet list, length, tone).",
      },
      {
        question: "What is Few-Shot Prompting?",
        answer:
          "Providing 2–5 concrete input/output examples directly inside the prompt so the model mirrors the exact style, structure, and logic you need.",
      },
      {
        question: "How do you reduce AI hallucinations in factual tasks?",
        answer:
          "Provide verified source text in context, instruct the model to say 'I don't know' when data is missing, and ask it to cite exact passages from the supplied material.",
      },
    ],
  },
  {
    id: 2,
    title: "Advanced Chain-of-Thought",
    description: "Reasoning patterns for complex analysis, math, and debugging.",
    items: [
      {
        question: "Why does Chain-of-Thought (CoT) prompting improve reasoning accuracy?",
        answer:
          "Asking the model to break a problem into intermediate reasoning steps before stating the final answer allocates more computation to logic and prevents premature jumps.",
      },
      {
        question: "What is Self-Consistency in prompt engineering?",
        answer:
          "Generating multiple independent reasoning paths for the same prompt and selecting the most consistent answer across runs to minimize random reasoning errors.",
      },
      {
        question: "When should you use Prompt Chaining instead of one giant prompt?",
        answer:
          "Use prompt chaining when a workflow has distinct stages (e.g., research -> outline -> draft -> critique) so each step can be validated and refined independently.",
      },
      {
        question: "How does a Critic / Evaluator prompt improve output quality?",
        answer:
          "In a second pass, you instruct the AI to grade its own draft against a strict rubric and rewrite any sections that miss clarity, accuracy, or tone targets.",
      },
    ],
  },
  {
    id: 3,
    title: "SME Automation Workflows",
    description: "Practical AI systems for small businesses and freelancers.",
    items: [
      {
        question: "What is the highest-ROI first AI automation for a small business?",
        answer:
          "Standardizing repetitive customer inquiry triage, FAQ drafting, and invoice/order summaries using structured templates before attempting full autonomous agents.",
      },
      {
        question: "Why is Human-in-the-Loop (HITL) essential for SME AI workflows?",
        answer:
          "Having a human approve customer-facing replies, pricing quotes, or financial summaries catches edge-case errors while still saving 70–80% of manual drafting time.",
      },
      {
        question: "Why should business automations request structured JSON output?",
        answer:
          "Structured JSON allows downstream tools (spreadsheets, CRMs, webhooks, billing nodes) to parse fields reliably without fragile text scraping.",
      },
      {
        question: "How do freelancers turn prompt workflows into repeatable products?",
        answer:
          "Package a tested multi-step prompt template, input checklist, and sample deliverables into a fixed-scope service or downloadable asset pack.",
      },
    ],
  },
];

export function SpacedRepetition() {
  const [activeDeckId, setActiveDeckId] = useState<number | null>(null);
  const [cardIndex, setCardIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [masteredCount, setMasteredCount] = useState(0);
  const [reviewQueue, setReviewQueue] = useState<Flashcard[]>([]);
  const [completed, setCompleted] = useState(false);
  const origin = getSiteOrigin();

  const activeDeck = DECKS.find((d) => d.id === activeDeckId) || null;

  const srsJsonLd = [
    buildBreadcrumbSchema(origin, [
      { name: "Home", path: "/" },
      { name: "Prompt Mastery SRS", path: "/ai-flashcards" },
    ]),
    {
      "@type": "LearningResource",
      name: "Himexa Prompt Mastery Spaced Repetition Flashcards",
      description: "Interactive spaced repetition flashcard decks covering prompt engineering fundamentals, chain-of-thought reasoning, and SME AI automation.",
      url: `${origin}/ai-flashcards`,
      learningResourceType: "Flashcards",
      educationalLevel: "Beginner to Advanced",
      provider: { "@id": `${origin}/#organization` },
      hasPart: DECKS.map((d) => ({
        "@type": "LearningResource",
        name: d.title,
        description: d.description,
      })),
    },
  ];

  const seoNode = (
    <SEO
      title={activeDeck ? `${activeDeck.title} Flashcards | Himexa SRS` : "Prompt Mastery SRS Flashcards | Learn AI | Himexa"}
      description="Retain prompt engineering fundamentals, chain-of-thought reasoning, and SME AI automation workflows with science-backed spaced repetition flashcards."
      keywords={[
        "Prompt engineering flashcards",
        "Spaced repetition AI learning",
        "Chain of thought prompting",
        "SME AI automation",
      ]}
      jsonLd={srsJsonLd}
    />
  );

  const startDeck = (deck: Deck) => {
    setActiveDeckId(deck.id);
    setReviewQueue([...deck.items]);
    setCardIndex(0);
    setShowAnswer(false);
    setMasteredCount(0);
    setCompleted(false);
  };

  const exitDeck = () => {
    setActiveDeckId(null);
    setReviewQueue([]);
    setCardIndex(0);
    setShowAnswer(false);
    setCompleted(false);
  };

  const handleRate = (rating: "again" | "good") => {
    const currentCard = reviewQueue[cardIndex];
    let updatedQueue = reviewQueue;

    if (rating === "again" && currentCard) {
      updatedQueue = [...reviewQueue, currentCard];
      setReviewQueue(updatedQueue);
    } else if (rating === "good") {
      setMasteredCount((prev) => prev + 1);
    }

    setShowAnswer(false);
    if (cardIndex + 1 >= updatedQueue.length) {
      setCompleted(true);
    } else {
      setCardIndex((prev) => prev + 1);
    }
  };

  if (activeDeck) {
    const currentCard = reviewQueue[cardIndex];
    const progressPercent =
      reviewQueue.length > 0
        ? Math.min(100, Math.round(((completed ? reviewQueue.length : cardIndex) / reviewQueue.length) * 100))
        : 0;

    return (
      <div className="max-w-3xl mx-auto py-12 px-4 md:px-6 text-center space-y-8">
        {seoNode}
        <div className="flex items-center justify-between gap-4">
          <Button variant="outline" size="sm" onClick={exitDeck}>
            Back to Decks
          </Button>
          <div className="text-sm font-medium text-muted-foreground">
            {completed
              ? "Session Complete"
              : `Card ${cardIndex + 1} of ${reviewQueue.length}`}
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-bold">Reviewing: {activeDeck.title}</h2>
          <Progress value={progressPercent} className="h-2 max-w-md mx-auto" />
        </div>

        {completed ? (
          <Card className="p-10 rounded-3xl border-border/50 bg-gradient-to-br from-card to-muted space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-green-500/10 text-green-500 flex items-center justify-center mx-auto">
              <Trophy className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h3 className="text-3xl font-bold tracking-tight">Deck Completed!</h3>
              <p className="text-muted-foreground">
                You mastered {masteredCount} of {activeDeck.items.length} core concepts in {activeDeck.title}.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 justify-center pt-2">
              <Button variant="outline" onClick={exitDeck}>
                All Decks
              </Button>
              <Button onClick={() => startDeck(activeDeck)}>
                <RotateCw className="w-4 h-4 mr-2" /> Review Again
              </Button>
            </div>
          </Card>
        ) : (
          <>
            <AnimatePresence mode="wait">
              <motion.div
                key={`${cardIndex}-${showAnswer ? "back" : "front"}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.2 }}
              >
                <Card
                  onClick={() => setShowAnswer((prev) => !prev)}
                  className="min-h-[280px] flex flex-col items-center justify-center p-8 cursor-pointer hover:shadow-lg transition-all rounded-3xl bg-gradient-to-br from-card to-muted border-border/50 select-none"
                >
                  <Badge variant="outline" className="mb-4 text-xs uppercase tracking-wider">
                    {showAnswer ? "Answer" : "Question — Click to flip"}
                  </Badge>
                  {showAnswer ? (
                    <p className="text-lg md:text-xl leading-relaxed text-foreground max-w-2xl">
                      {currentCard?.answer}
                    </p>
                  ) : (
                    <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-balance max-w-2xl">
                      {currentCard?.question}
                    </h3>
                  )}
                </Card>
              </motion.div>
            </AnimatePresence>

            <div className="flex flex-wrap gap-4 justify-center">
              {!showAnswer ? (
                <Button
                  size="lg"
                  className="min-w-40 h-12 text-base"
                  onClick={() => setShowAnswer(true)}
                >
                  Show Answer
                </Button>
              ) : (
                <>
                  <Button
                    variant="outline"
                    size="lg"
                    className="min-w-36 h-12 border-destructive/40 text-destructive hover:bg-destructive/10"
                    onClick={() => handleRate("again")}
                  >
                    <XCircle className="w-4 h-4 mr-2" /> Review Again
                  </Button>
                  <Button
                    size="lg"
                    className="min-w-36 h-12 bg-green-600 hover:bg-green-700 text-white"
                    onClick={() => handleRate("good")}
                  >
                    <CheckCircle2 className="w-4 h-4 mr-2" /> Got It
                  </Button>
                </>
              )}
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto py-12 px-4 md:px-6">
      {seoNode}
      <div className="text-center space-y-4 mb-12">
        <Badge
          variant="outline"
          className="mb-2 bg-pink-500/10 text-pink-500 border-pink-500/20 px-3 py-1 font-semibold uppercase tracking-widest text-xs"
        >
          Science-Backed Learning
        </Badge>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
          Prompt Mastery{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-rose-500">
            SRS
          </span>
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Commit the most effective AI workflows to memory through intelligent spaced repetition flashcards.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {DECKS.map((deck) => (
          <Card
            key={deck.id}
            className="hover:shadow-lg hover:-translate-y-1 transition-all border-border/50 cursor-pointer flex flex-col"
            onClick={() => startDeck(deck)}
          >
            <CardContent className="p-8 text-center space-y-4 flex-1 flex flex-col">
              <div className="w-16 h-16 rounded-2xl bg-pink-500/10 text-pink-500 flex items-center justify-center mx-auto">
                <BrainCircuit className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-xl">{deck.title}</h3>
              <p className="text-sm text-muted-foreground flex-1">{deck.description}</p>
              <p className="text-xs font-medium text-pink-500">
                {deck.items.length} flashcards ready for review
              </p>
              <Button variant="outline" className="w-full">
                Start Review <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
