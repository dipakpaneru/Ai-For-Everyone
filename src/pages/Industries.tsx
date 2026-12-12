import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { INDUSTRIES } from "@/src/data/curatedData";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SEO, buildBreadcrumbSchema, getSiteOrigin } from "@/src/components/SEO";

export function Industries() {
  const origin = getSiteOrigin();

  return (
    <div className="max-w-6xl mx-auto">
      <SEO
        title="AI Industry Playbooks for Nepal & Global Sectors | Himexa"
        description="Explore 10 industry-specific AI guides covering Marketing, Software, Education, Healthcare, Finance, E-Commerce, Tourism, Agriculture, and Freelancing."
        keywords={[
          "AI industries Nepal",
          "AI for Nepali SMEs",
          "AI tourism Nepal",
          "AgriTech AI Nepal",
          "AI ecommerce Kathmandu",
          "industry AI playbooks",
        ]}
        jsonLd={[
          buildBreadcrumbSchema(origin, [
            { name: "Home", path: "/" },
            { name: "Industries", path: "/ai-industries" },
          ]),
          {
            "@type": "CollectionPage",
            name: "Himexa AI Industry Playbooks",
            url: `${origin}/ai-industries`,
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: INDUSTRIES.length,
              itemListElement: INDUSTRIES.map((ind, idx) => ({
                "@type": "ListItem",
                position: idx + 1,
                name: ind.name,
                url: `${origin}/ai-industries/${ind.id}`,
                description: ind.description,
              })),
            },
          },
        ]}
      />

      <div className="mb-12 space-y-3">
        <Badge variant="outline" className="text-xs uppercase tracking-widest">
          {INDUSTRIES.length} Industry Verticals
        </Badge>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">AI Industry Playbooks</h1>
        <p className="text-lg text-muted-foreground max-w-3xl">
          Discover how AI transforms key sectors across Nepal and the global digital economy—complete with localized use cases, tailored prompts, and an industry AI consultant.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {INDUSTRIES.map((industry, index) => {
          const IconComponent = (Icons as any)[industry.icon] || Icons.HelpCircle;
          
          return (
            <motion.div
              key={industry.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: Math.min(index * 0.06, 0.4) }}
            >
              <Link to={`/ai-industries/${industry.id}`} className="block h-full">
                <Card className="h-full transition-all hover:shadow-md hover:border-primary/50 group cursor-pointer flex flex-col">
                  <CardHeader>
                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <IconComponent className="w-6 h-6 text-primary" />
                    </div>
                    <CardTitle>{industry.name}</CardTitle>
                    <CardDescription>{industry.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="mt-auto space-y-3">
                    <p className="text-xs text-muted-foreground line-clamp-2">{industry.localContext}</p>
                    <div className="text-sm text-primary font-medium flex items-center">
                      View Playbook ({industry.useCases.length} Use Cases){" "}
                      <Icons.ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
