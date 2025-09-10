"use client";

import * as React from "react";
import { Send, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

type ChatRole = "user" | "bot";

interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  timestamp: number;
}

interface ChatBotProps {
  className?: string;
  style?: React.CSSProperties;
  title?: string;
  quickActions?: Array<{ label: string; prompt: string }>;
  typingDelayMs?: number;
}

const STORAGE_KEY = "aapda-mitra-chat";

function formatTime(ts: number) {
  try {
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

function getInitialMessages(): ChatMessage[] {
  const greeting: ChatMessage = {
    id: crypto.randomUUID(),
    role: "bot",
    content:
      "Namaste! I’m Aapda Mitra. I can help with SOS, status updates, and nearby shelters.\nTry quick actions below or type “help”, “status”, or “shelter”.",
    timestamp: Date.now(),
  };
  return [greeting];
}

function makeBotResponse(input: string): string {
  const text = input.trim().toLowerCase();

  if (text.includes("help") || text.includes("sos") || text.includes("emergency")) {
    return [
      "SOS request received. Notifying local responders.",
      "Location (approx): 28.6139° N, 77.2090° E",
      "Keep your phone charged and stay in a safe area. Help is on the way.",
    ].join("\n");
  }

  if (text.includes("status") || text.includes("update") || text.includes("conditions")) {
    return [
      "Current status for your area:",
      "• Flood risk: Moderate; river level rising 5 cm/hr",
      "• Roads: NH48 partially closed; use alternate route via Sector 22",
      "• Power: Intermittent outages reported; keep devices charged",
      "Stay alert and follow official advisories.",
    ].join("\n");
  }

  if (text.includes("shelter") || text.includes("relief") || text.includes("camp")) {
    return [
      "Nearest relief shelter:",
      "Community Hall, Sector 14 (0.8 km)",
      "Facilities: Drinking water, first aid, bedding",
      "Hours: 24/7 during alert period",
      "Directions available on request.",
    ].join("\n");
  }

  return "I’m here to help. You can say “help” for SOS, “status” for conditions, or “shelter” for nearby shelters.";
}

export default function ChatBot({
  className,
  style,
  title = "Aapda Mitra",
  quickActions = [
    { label: "Help / SOS", prompt: "help" },
    { label: "Check Status", prompt: "status" },
    { label: "Find Shelter", prompt: "shelter" },
  ],
  typingDelayMs = 900,
}: ChatBotProps) {
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [input, setInput] = React.useState("");
  const [isTyping, setIsTyping] = React.useState(false);
  const endRef = React.useRef<HTMLDivElement | null>(null);
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const isMounted = React.useRef(false);

  // Load persisted session chat on mount
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as ChatMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
        } else {
          setMessages(getInitialMessages());
        }
      } catch {
        setMessages(getInitialMessages());
      }
    } else {
      setMessages(getInitialMessages());
    }
    isMounted.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist on change
  React.useEffect(() => {
    if (!isMounted.current || typeof window === "undefined") return;
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  }, [messages]);

  // Smooth scroll to bottom on new messages or typing
  React.useEffect(() => {
    const node = endRef.current;
    if (!node) return;
    const timer = window.setTimeout(() => {
      node.scrollIntoView({ behavior: "smooth", block: "end" });
    }, 20);
    return () => window.clearTimeout(timer);
  }, [messages, isTyping]);

  function sendUserMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmed,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    const response = makeBotResponse(trimmed);

    // Simulate realistic typing with small staged delay
    const baseDelay = Math.max(typingDelayMs, 600);
    const extra = Math.min(1500, Math.floor(response.length / 4)); // cap extra delay
    const totalDelay = baseDelay + extra;

    const timeout = window.setTimeout(() => {
      const botMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "bot",
        content: response,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);

      // Toast for SOS
      if (/help|sos|emergency/i.test(trimmed)) {
        toast("SOS dispatched to local responders with your approximate location.");
      }
    }, totalDelay);

    return () => window.clearTimeout(timeout);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    sendUserMessage(input);
  }

  const ariaBusy = isTyping ? "true" : "false";

  return (
    <section
      className={cn(
        "w-full max-w-full rounded-lg bg-surface-1 text-foreground shadow-sm ring-1 ring-border",
        "flex flex-col",
        className
      )}
      style={style}
      aria-label="Aapda Mitra chatbot"
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border/60">
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary">
          <MessageSquare className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h3 className="text-base font-semibold leading-none tracking-tight">{title}</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">Disaster response assistant</p>
        </div>
      </div>

      {/* Quick actions */}
      <div className="px-3 pt-3">
        <div className="flex flex-wrap gap-2">
          {quickActions.map((qa) => (
            <Button
              key={qa.label}
              type="button"
              variant="secondary"
              size="sm"
              className={cn(
                "rounded-full bg-secondary text-secondary-foreground hover:bg-secondary/80",
                "border border-border/60"
              )}
              onClick={() => sendUserMessage(qa.prompt)}
              aria-label={qa.label}
              disabled={isTyping}
            >
              {qa.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Messages list */}
      <div
        ref={listRef}
        role="log"
        aria-live="polite"
        aria-busy={ariaBusy}
        className={cn(
          "relative mt-3 h-[380px] w-full overflow-y-auto px-3 pb-3",
          "sm:h-[480px]"
        )}
      >
        <ul className="flex w-full flex-col gap-3">
          {messages.map((m) => {
            const isUser = m.role === "user";
            return (
              <li key={m.id} className={cn("flex w-full", isUser ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-3 py-2.5 shadow-sm",
                    "break-words text-sm leading-relaxed",
                    isUser
                      ? "bg-primary text-primary-foreground rounded-br-sm"
                      : "bg-surface-2 text-foreground/95 border border-border/60 rounded-bl-sm"
                  )}
                >
                  <p className="whitespace-pre-wrap">{m.content}</p>
                  <div
                    className={cn(
                      "mt-1.5 text-[11px]",
                      isUser ? "text-primary-foreground/80" : "text-muted-foreground"
                    )}
                  >
                    {formatTime(m.timestamp)}
                  </div>
                </div>
              </li>
            );
          })}

          {isTyping && (
            <li className="flex w-full justify-start">
              <div className="max-w-[70%] rounded-2xl rounded-bl-sm border border-border/60 bg-surface-2 px-3 py-2.5 shadow-sm">
                <div className="flex items-center gap-2">
                  <span className="sr-only">Aapda Mitra is typing</span>
                  <TypingDots />
                </div>
              </div>
            </li>
          )}
        </ul>
        <div ref={endRef} />
      </div>

      {/* Composer */}
      <form onSubmit={handleSubmit} className="border-t border-border/60">
        <div className="flex items-end gap-2 p-3">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message…"
            className={cn(
              "flex-1 bg-secondary text-foreground placeholder:text-muted-foreground",
              "border border-border/60 focus-visible:ring-1 focus-visible:ring-ring"
            )}
            aria-label="Message input"
            disabled={isTyping}
            autoComplete="off"
          />
          <Button
            type="submit"
            className="bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-ring"
            aria-label="Send message"
            disabled={!input.trim() || isTyping}
          >
            <Send className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Send
          </Button>
        </div>
      </form>
    </section>
  );
}

function TypingDots() {
  return (
    <div className="flex items-center gap-1.5 text-muted-foreground">
      <span className="inline-block h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.3s]" />
      <span className="inline-block h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.15s]" />
      <span className="inline-block h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground" />
      <span className="ml-2 text-[11px]">Typing…</span>
    </div>
  );
}