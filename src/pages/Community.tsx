import { useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MessageCircle, Users, Trophy, CheckCircle2, AlertCircle } from "lucide-react";
import { useAuth } from "../lib/AuthContext";
import { SEO, buildBreadcrumbSchema, getSiteOrigin } from "../components/SEO";

export function Community() {
  const { user } = useAuth();
  const [joined, setJoined] = useState(false);
  const [authNotice, setAuthNotice] = useState(false);
  const [joinedChannels, setJoinedChannels] = useState<{ discord: boolean; facebook: boolean }>({
    discord: false,
    facebook: false,
  });
  const origin = getSiteOrigin();

  const handleJoin = () => {
    if (!user) {
      setAuthNotice(true);
      return;
    }
    setAuthNotice(false);
    setJoined(true);
  };

  const communityJsonLd = [
    buildBreadcrumbSchema(origin, [
      { name: "Home", path: "/" },
      { name: "Community", path: "/ai-community" },
    ]),
    {
      "@type": "WebPage",
      name: "Himexa AI Community",
      description: "Connect with AI learners, developers, and creators across Nepal and South Asia via Discord, Facebook, and weekly prompt engineering challenges.",
      url: `${origin}/ai-community`,
      publisher: { "@id": `${origin}/#organization` },
    },
  ];

  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto">
      <SEO
        title="Himexa AI Community & Weekly Challenges | Nepal"
        description="Connect with thousands of AI learners, developers, and creators across Kathmandu, Nepal, and South Asia. Join weekly prompt engineering challenges."
        keywords={[
          "Nepal AI community",
          "Kathmandu AI developers",
          "Prompt engineering challenge",
          "Himexa Discord",
        ]}
        jsonLd={communityJsonLd}
      />
      <div className="text-center mb-6">
        <h1 className="text-3xl font-bold tracking-tight mb-4">Join the Himexa Community</h1>
        <p className="text-muted-foreground text-lg">
          Connect with thousands of AI learners, creators, and professionals across Nepal and South Asia.
        </p>
      </div>
      
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="w-12 h-12 rounded-full bg-[#5865F2]/10 flex items-center justify-center mb-4">
              <MessageCircle className="w-6 h-6 text-[#5865F2]" />
            </div>
            <CardTitle>Discord Server</CardTitle>
            <CardDescription>Join our active Discord community for real-time chat, AI help, and networking.</CardDescription>
          </CardHeader>
          <CardContent>
            {joinedChannels.discord ? (
              <div className="flex items-center justify-center gap-2 rounded-md border border-green-500/30 bg-green-500/10 py-2.5 text-sm font-medium text-green-700 dark:text-green-400">
                <CheckCircle2 className="w-4 h-4" /> Discord Invite Requested
              </div>
            ) : (
              <Button
                className="w-full bg-[#5865F2] hover:bg-[#4752C4] text-white"
                onClick={() => setJoinedChannels((prev) => ({ ...prev, discord: true }))}
              >
                Join Discord
              </Button>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <div className="w-12 h-12 rounded-full bg-[#1877F2]/10 flex items-center justify-center mb-4">
              <Users className="w-6 h-6 text-[#1877F2]" />
            </div>
            <CardTitle>Facebook Group</CardTitle>
            <CardDescription>Join our Facebook group to share your AI projects, ask questions, and discover resources.</CardDescription>
          </CardHeader>
          <CardContent>
            {joinedChannels.facebook ? (
              <div className="flex items-center justify-center gap-2 rounded-md border border-green-500/30 bg-green-500/10 py-2.5 text-sm font-medium text-green-700 dark:text-green-400">
                <CheckCircle2 className="w-4 h-4" /> Group Membership Requested
              </div>
            ) : (
              <Button
                className="w-full bg-[#1877F2] hover:bg-[#0C63D4] text-white"
                onClick={() => setJoinedChannels((prev) => ({ ...prev, facebook: true }))}
              >
                Join Facebook Group
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <Card className="bg-primary/5 border-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-primary" />
              Weekly AI Challenges
            </CardTitle>
            <CardDescription>Participate in our weekly challenges to earn XP, badges, and showcase your skills.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-background rounded-lg border p-4 mb-4 space-y-4">
              <div>
                <h4 className="font-semibold mb-2">This Week: The Prompt Engineering Challenge</h4>
                <p className="text-sm text-muted-foreground">
                  Write a prompt that generates a complete onboarding plan for a new employee. Top 3 prompts win free Marketplace credits!
                </p>
              </div>

              {authNotice && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
                  <span className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    Please log in to join weekly challenges.
                  </span>
                  <Link to="/login">
                    <Button size="sm" variant="default">Log In</Button>
                  </Link>
                </div>
              )}

              {joined ? (
                <div className="text-sm text-green-600 dark:text-green-400 flex items-center font-semibold">
                  <CheckCircle2 className="w-4 h-4 mr-1.5" /> Successfully Joined the Challenge!
                </div>
              ) : (
                <Button onClick={handleJoin}>Join Challenge</Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
