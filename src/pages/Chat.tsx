import { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Send, Bot, User, Loader2, Copy, CheckCircle2, Trash2, Sparkles, Globe, ShieldCheck, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { SEO, buildBreadcrumbSchema, getSiteOrigin } from '../components/SEO';

interface GroundingChunk {
  web?: {
    uri?: string;
    title?: string;
    source?: string;
    badge?: string;
    year?: string;
  };
}

interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
  chunks?: GroundingChunk[];
}

function getSafeExternalUrl(raw?: string): string | null {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

function getSafeHostname(uri: string): string | null {
  try {
    return new URL(uri).hostname;
  } catch {
    return null;
  }
}

export function Chat() {
  const [searchParams] = useSearchParams();
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Hello! I am your Himexa Education AI Copilot backed by Google & official academic sources (ERIC .gov, Cornell arXiv, Crossref DOI, DOAJ, Open Library & Wikimedia). Search or ask about any topic to learn from verified official sources!' }
  ]);
  const [input, setInput] = useState(() => (searchParams.get('message') || '').trim().slice(0, 500));
  const [isLoading, setIsLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const userScrolledUp = useRef(false);
  const streamAbortRef = useRef<AbortController | null>(null);

  const scrollToBottom = () => {
    if (!userScrolledUp.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const queryMessage = (searchParams.get('message') || '').trim().slice(0, 500);
    if (queryMessage) {
      setInput(queryMessage);
    }
  }, [searchParams]);

  useEffect(() => {
    return () => {
      streamAbortRef.current?.abort();
    };
  }, []);

  const copyToClipboard = async (text: string, index: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const clearChat = () => {
    streamAbortRef.current?.abort();
    setIsLoading(false);
    setMessages([{ role: 'assistant', content: 'Chat cleared. How can I assist you?' }]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    streamAbortRef.current?.abort();
    const controller = new AbortController();
    streamAbortRef.current = controller;

    const textToSend = input;
    setMessages(prev => [...prev, { role: 'user', content: textToSend }, { role: 'assistant', content: '' }]);
    setInput('');
    setIsLoading(true);

    const standardMessages = messages
      .filter((m, i) => i > 0 && m.content) // Skip the first greeting message
      .map(m => ({
        role: m.role,
        content: m.content
      }));
      
    const messagesToSend = [...standardMessages, { role: 'user', content: textToSend }];

    try {
      const response = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({ 
          messages: messagesToSend, 
          message: textToSend,
          provider: 'gemini',
        }),
      });
      
      if (!response.ok) {
        let errorMsg = `Error: ${response.status} ${response.statusText}`;
        try {
          const errorData = await response.json();
          if (errorData.error) errorMsg = errorData.error;
        } catch(e) {}
        throw new Error(errorMsg);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Streaming is not supported by this browser.');
      }
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        
        let boundary = buffer.indexOf('\n\n');
        while (boundary !== -1) {
          const chunkStr = buffer.slice(0, boundary);
          buffer = buffer.slice(boundary + 2);
          
          if (chunkStr.startsWith('data: ')) {
            const dataStr = chunkStr.slice(6).trim();
            if (dataStr && dataStr !== '[DONE]') {
              let data: any = null;
              try {
                data = JSON.parse(dataStr);
              } catch (e) {
                console.error('Error parsing JSON from stream:', e);
              }
              if (data?.error) {
                throw new Error(data.error);
              }
              if (data?.text || data?.chunks) {
                setMessages(prev => {
                  const newMessages = [...prev];
                  const lastIndex = newMessages.length - 1;
                  newMessages[lastIndex] = {
                    ...newMessages[lastIndex],
                    content: newMessages[lastIndex].content + (data.text || ''),
                    chunks: Array.isArray(data.chunks) ? data.chunks : newMessages[lastIndex].chunks,
                  };
                  return newMessages;
                });
              }
            }
          }
          boundary = buffer.indexOf('\n\n');
        }
      }
    } catch (error: any) {
      if (error?.name === 'AbortError') return;
      console.error('Chat error:', error);
      setMessages(prev => {
        const newMessages = [...prev];
        const lastIndex = newMessages.length - 1;
        newMessages[lastIndex] = {
          ...newMessages[lastIndex],
          content: 'Error: ' + error.message
        };
        return newMessages;
      });
    } finally {
      if (streamAbortRef.current === controller) {
        setIsLoading(false);
        userScrolledUp.current = false;
      }
    }
  };

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.target as HTMLDivElement;
    const isAtBottom = target.scrollHeight - target.scrollTop <= target.clientHeight + 50;
    userScrolledUp.current = !isAtBottom;
  };

  const origin = getSiteOrigin();
  const chatJsonLd = [
    buildBreadcrumbSchema(origin, [
      { name: "Home", path: "/" },
      { name: "AI Copilot", path: "/ai-copilot" },
    ]),
    {
      "@type": "WebApplication",
      name: "Himexa AI Copilot",
      url: `${origin}/ai-copilot`,
      applicationCategory: "ProductivityApplication",
      operatingSystem: "Any",
      description: "Real-time streaming AI copilot powered by Google Gemini and OpenAI for learners, freelancers, and SMEs in Nepal.",
      offers: { "@type": "Offer", price: "0", priceCurrency: "NPR" },
    },
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-14rem)] min-h-[500px] w-full max-w-4xl mx-auto items-center">
      <SEO
        title="Himexa AI Copilot — Live Gemini & ChatGPT Chat"
        description="Chat in real time with Himexa AI Copilot powered by Google Gemini and OpenAI. Stream answers, draft bilingual workflows, and solve business tasks."
        keywords={[
          "Himexa AI Copilot",
          "Gemini chat Nepal",
          "Free AI chat assistant",
          "Nepali English AI assistant",
        ]}
        jsonLd={chatJsonLd}
      />
      <Card className="flex flex-col w-full h-full shadow-xl border-primary/10 overflow-hidden bg-background">
        
        {/* Header Options */}
        <div className="bg-primary/5 p-4 border-b flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-primary" />
            <h1 className="font-semibold text-primary text-base">Himexa AI Copilot</h1>
          </div>
          
          <div className="flex items-center gap-2">
            <Link to="/education-search">
              <Badge variant="secondary" className="text-xs font-medium flex items-center gap-1.5 hover:bg-primary/15 transition-colors cursor-pointer">
                <Search className="w-3.5 h-3.5 text-primary" /> Edu Search
              </Badge>
            </Link>
            <Badge variant="outline" className="bg-background text-xs font-medium flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-primary" /> Official Edu &amp; Google Search
            </Badge>
            <Button variant="ghost" size="icon" onClick={clearChat} title="Clear Chat" aria-label="Clear chat history">
              <Trash2 className="w-4 h-4 text-muted-foreground" />
            </Button>
          </div>
        </div>
        
        {/* Chat Area */}
        <div className="flex-1 p-4 overflow-y-auto" onScroll={handleScroll}>
          <div className="flex flex-col gap-6 p-2">
            {messages.map((message, i) => (
              <div
                key={i}
                className={`flex gap-3 max-w-[85%] ${
                  message.role === 'user' ? 'self-end flex-row-reverse' : 'self-start'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {message.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                </div>
                
                <div
                  className={`relative group rounded-2xl px-4 py-3 ${
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted/50 border border-border/50 text-foreground'
                  }`}
                >
                  {message.role === 'assistant' && !message.content && isLoading && (
                    <div className="flex gap-1.5 items-center h-5">
                      <div className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  )}
                  
                  {message.role === 'assistant' && message.content && (
                    <div className="markdown-body text-sm prose dark:prose-invert max-w-none">
                      <Markdown remarkPlugins={[remarkGfm]}>
                        {message.content}
                      </Markdown>
                      {message.chunks && message.chunks.length > 0 && (
                        <div className="mt-4 pt-3 border-t border-border/60 not-prose">
                          <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                            Verified Official Education &amp; Google Sources
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {message.chunks.map((chunk, idx) => {
                              const safeUrl = getSafeExternalUrl(chunk.web?.uri);
                              if (!safeUrl) return null;
                              const hostname = getSafeHostname(safeUrl);
                              return (
                                <a
                                  key={idx}
                                  href={safeUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center gap-2 bg-background border px-2.5 py-1.5 rounded-lg text-xs hover:border-primary/40 hover:bg-muted/60 transition-colors max-w-[260px]"
                                  title={chunk.web?.title || safeUrl}
                                >
                                  <div className="w-4 h-4 shrink-0 rounded bg-muted flex items-center justify-center">
                                    {hostname ? (
                                      <img
                                        src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=32`}
                                        className="w-3 h-3"
                                        alt=""
                                      />
                                    ) : (
                                      <Globe className="w-3 h-3 text-muted-foreground" />
                                    )}
                                  </div>
                                  <div className="min-w-0">
                                    <div className="truncate font-medium text-foreground">
                                      {chunk.web?.title || hostname || safeUrl}
                                    </div>
                                    {(chunk.web?.badge || chunk.web?.source) && (
                                      <div className="truncate text-[10px] text-muted-foreground">
                                        {chunk.web?.badge || chunk.web?.source}
                                      </div>
                                    )}
                                  </div>
                                </a>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  
                  {message.role === 'user' && (
                    <div className="whitespace-pre-wrap text-sm">{message.content}</div>
                  )}

                  {message.role === 'assistant' && message.content && (
                    <div className="absolute -bottom-8 right-0 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 bg-background/80 hover:bg-background border shadow-sm backdrop-blur-sm"
                        onClick={() => copyToClipboard(message.content, i)}
                      >
                        {copiedIndex === i ? (
                          <CheckCircle2 className="w-3 h-3 text-green-500" />
                        ) : (
                          <Copy className="w-3 h-3 text-muted-foreground" />
                        )}
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="p-4 bg-background border-t">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Start your conversation here..."
              className="flex-1 focus-visible:ring-1 bg-muted/20"
              disabled={isLoading}
            />
            <Button 
              type="submit" 
              disabled={isLoading || !input.trim()}
              className="px-6 shadow-sm"
              size="default"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Send
                </>
              )}
            </Button>
          </form>
          <div className="text-center mt-2">
            <span className="text-[10px] text-muted-foreground/60">Real-time streaming • Data may be inaccurate</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
