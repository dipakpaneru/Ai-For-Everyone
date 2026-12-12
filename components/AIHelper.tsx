import { useState, useEffect, useRef } from 'react';
import { Send, Bot, Loader2, Copy, CheckCircle2, Globe, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  chunks?: any[];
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

export function AIHelper({ industry, useCase, initialMessage }: { industry?: string; useCase?: string; initialMessage?: string | null }) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: `Hello! I'm your AI consultant. I can help you figure out exactly how to use AI for ${industry || 'your needs'}. Ask me anything, or ask me to write a prompt for you!`
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const userScrolledUp = useRef(false);
  const initialMessageSentRef = useRef<string | null>(null);

  const scrollToBottom = (instant = false) => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: instant ? 'auto' : 'smooth' });
    }
  };

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.target as HTMLDivElement;
    const isAtBottom = target.scrollHeight - target.scrollTop - target.clientHeight < 150;
    userScrolledUp.current = !isAtBottom;
  };

  useEffect(() => {
    if (!userScrolledUp.current) {
      scrollToBottom(true);
    }
  }, [messages, isLoading]);

  useEffect(() => {
    if (initialMessage && initialMessageSentRef.current !== initialMessage) {
      initialMessageSentRef.current = initialMessage;
      setInput(initialMessage.trim().slice(0, 500));
    }
  }, [initialMessage]);

  const sendMessage = async (overrideInput?: string) => {
    const textToSend = overrideInput || input;
    if (!textToSend.trim() || isLoading) return;
    
    userScrolledUp.current = false;
    const newMessages = [...messages, { role: 'user' as const, content: textToSend }];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    const standardMessages = messages
      .filter((m, i) => i > 0 && m.content) // Skip the first greeting message and empty loading
      .map(m => ({
        role: m.role,
        content: m.content
      }));
      
    const messagesToSend = [...standardMessages, { role: 'user', content: textToSend }];

    try {
      const response = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: messagesToSend, industry, useCase, provider: 'gemini' }),
      });
      
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Failed to make request");
      }
      
      setMessages([...newMessages, { role: 'assistant', content: '', chunks: [] }]);
      
      const reader = response.body?.getReader();
      if (!reader) throw new Error("Stream not supported");
      
      const decoder = new TextDecoder();
      let done = false;
      let buffer = "";

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        if (value) {
          buffer += decoder.decode(value, { stream: true });
          
          let boundary = buffer.indexOf('\n\n');
          while (boundary !== -1) {
            const chunkStr = buffer.slice(0, boundary);
            buffer = buffer.slice(boundary + 2);
            
            if (chunkStr.startsWith('data: ')) {
               const dataStr = chunkStr.slice(6).trim();
               if (dataStr === '[DONE]') {
                 boundary = buffer.indexOf('\n\n');
                 continue;
               }
               if (dataStr) {
                 try {
                   const parsed = JSON.parse(dataStr);
                   if (parsed.error) {
                      setMessages(msgs => {
                         const updated = [...msgs];
                         updated[updated.length - 1] = { 
                            ...updated[updated.length - 1], 
                            content: updated[updated.length - 1].content + `\n\n**Error:** ${parsed.error}` 
                         };
                         return updated;
                      });
                   } else {
                     setMessages(msgs => {
                       const updated = [...msgs];
                       const last = { ...updated[updated.length - 1] };
                       if (parsed.text) last.content += parsed.text;
                       if (parsed.chunks) last.chunks = parsed.chunks;
                       updated[updated.length - 1] = last;
                       return updated;
                     });
                   }
                 } catch(e) { }
               }
            }
            boundary = buffer.indexOf('\n\n');
          }
        }
      }
    } catch (error: any) {
      const errText = `**Error:** ${error.message || 'Failed to connect to the AI service. Please try again.'}`;
      setMessages(msgs => {
        const last = msgs[msgs.length - 1];
        if (last && last.role === 'assistant' && !last.content) {
          const updated = [...msgs];
          updated[updated.length - 1] = { ...last, content: errText };
          return updated;
        }
        return [...msgs, { role: 'assistant', content: errText }];
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <Card className="flex flex-col h-[500px] shadow-lg border-primary/10">
      <div className="bg-primary/5 p-4 border-b flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-primary" />
          <h3 className="font-semibold text-primary">AI Consultant</h3>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-background text-xs font-medium flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-primary" /> Gemini Search
          </Badge>
          {(industry || useCase) && (
            <div className="flex gap-2">
              {industry && <Badge variant="secondary" className="hidden sm:inline-flex">{industry}</Badge>}
              {useCase && <Badge variant="outline" className="hidden sm:inline-flex">{useCase}</Badge>}
            </div>
          )}
        </div>
      </div>
      
      <div className="flex-1 p-4 overflow-y-auto" onScroll={handleScroll}>
        <div className="flex flex-col gap-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                  <Bot className="w-4 h-4 text-primary" />
                </div>
              )}
              <div className={`px-4 py-3 rounded-2xl max-w-[85%] ${
                msg.role === 'user' 
                  ? 'bg-primary text-primary-foreground rounded-tr-sm' 
                  : 'bg-muted/50 rounded-tl-sm text-foreground shadow-sm'
              }`}>
                {msg.role === 'assistant' ? (
                  <div className="prose prose-sm dark:prose-invert max-w-none prose-p:leading-relaxed prose-pre:p-0 prose-pre:bg-transparent">
                    {msg.content ? (
                      <Markdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          code({ node, inline, className, children, ...props }: any) {
                            const match = /language-(\w+)/.exec(className || '');
                            
                            if (!inline && match) {
                              return (
                                <div className="relative group rounded-md overflow-hidden my-4 border bg-zinc-950">
                                  <div className="flex items-center justify-between px-4 py-1.5 bg-zinc-900 border-b border-zinc-800">
                                    <span className="text-xs text-zinc-400 font-mono lowercase">{match[1]}</span>
                                    <Button 
                                      variant="ghost" 
                                      size="icon" 
                                      className="h-6 w-6 text-zinc-400 hover:text-zinc-100 transition-colors"
                                      onClick={() => handleCopy(String(children).replace(/\n$/, ''), i)}
                                    >
                                      {copiedIndex === i ? <CheckCircle2 className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                                    </Button>
                                  </div>
                                  <SyntaxHighlighter
                                    {...props}
                                    style={vscDarkPlus}
                                    language={match[1]}
                                    PreTag="div"
                                    className="!m-0 !bg-transparent text-sm"
                                    customStyle={{ margin: 0, padding: '1rem', background: 'transparent' }}
                                  >
                                    {String(children).replace(/\n$/, '')}
                                  </SyntaxHighlighter>
                                </div>
                              );
                            }
                            
                            return (
                              <code {...props} className={`${className || ''} bg-primary/10 text-primary rounded px-1.5 py-0.5 font-mono text-sm`}>
                                {children}
                              </code>
                            );
                          },
                          table({ children, ...props }) {
                            return (
                              <div className="overflow-x-auto my-6 border rounded-lg">
                                <table className="w-full text-sm my-0" {...props}>
                                  {children}
                                </table>
                              </div>
                            );
                          },
                          th({ children, ...props }) {
                            return <th className="bg-muted px-4 py-2 font-semibold text-left border-b" {...props}>{children}</th>;
                          },
                          td({ children, ...props }) {
                            return <td className="px-4 py-2 border-b last:border-0" {...props}>{children}</td>;
                          }
                        }}
                      >
                        {msg.content}
                      </Markdown>
                    ) : (isLoading && i === messages.length - 1 ? (
                       <div className="flex gap-1 items-center h-5">
                          <span className="w-1.5 h-1.5 bg-primary/50 rounded-full animate-bounce"></span>
                          <span className="w-1.5 h-1.5 bg-primary/50 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                          <span className="w-1.5 h-1.5 bg-primary/50 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                       </div>
                    ) : null)}
                    {msg.chunks && msg.chunks.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-primary/10">
                        <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1">
                           <Globe className="w-3 h-3" /> Verified Official Education &amp; Google Sources
                        </p>
                        <div className="flex flex-wrap gap-2">
                           {msg.chunks.map((chunk, idx) => {
                             const safeUrl = getSafeExternalUrl(chunk.web?.uri);
                             if (!safeUrl) return null;
                             const hostname = getSafeHostname(safeUrl);
                             return (
                             <a key={idx} href={safeUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-background border px-2.5 py-1.5 rounded-md text-xs hover:bg-muted transition-colors max-w-[240px]" title={chunk.web?.title}>
                               <div className="w-4 h-4 shrink-0 rounded bg-muted flex items-center justify-center">
                                 {hostname ? (
                                   <img src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=32`} className="w-3 h-3" alt="" />
                                 ) : (
                                   <Globe className="w-3 h-3 text-muted-foreground" />
                                 )}
                               </div>
                               <div className="min-w-0">
                                 <div className="truncate font-medium">{chunk.web?.title || hostname || safeUrl}</div>
                                 {(chunk.web?.badge || chunk.web?.source) && (
                                   <div className="truncate text-[10px] text-muted-foreground">{chunk.web?.badge || chunk.web?.source}</div>
                                 )}
                               </div>
                             </a>
                             );
                           })}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-sm">{msg.content}</p>
                )}
              </div>
            </div>
          ))}
          {/* We now show a typing indicator inside the Markdown block itself if there's no content yet. 
              Let's also optionally add a suggestion block for real-time search queries */}
          {messages.length === 1 && !isLoading && (
             <div className="flex flex-wrap gap-2 mt-4 ml-11">
               {["What are the best AI tools for "+ (industry || "business") + "?", "Give me a prompt for " + (useCase || "productivity")].map((query, i) => (
                 <button 
                    key={i}
                    onClick={() => sendMessage(query)}
                    className="text-xs border bg-background hover:bg-muted transition-colors px-3 py-1.5 rounded-full text-foreground/80 flex items-center gap-1.5"
                 >
                    <Globe className="w-3 h-3 opacity-50" />
                    {query}
                 </button>
               ))}
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>
      
      <div className="p-4 border-t">
        <form 
          onSubmit={(e) => { e.preventDefault(); sendMessage(); }}
          className="flex gap-2"
        >
          <Input 
            placeholder="Ask for a prompt or guidance..." 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
            className="rounded-full"
          />
          <Button type="submit" size="icon" disabled={isLoading || !input.trim()} className="rounded-full shrink-0">
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </Card>
  );
}
