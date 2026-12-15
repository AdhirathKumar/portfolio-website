// The chat panel itself. Loaded on demand by Chatbot.jsx: react-markdown is most of its weight,
// and most visitors never open the chat.
import { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { sendMessageStream } from "../api/chat";

const markdownComponents = {
  a: ({ href, children, ...props }) => {
    const isExternal = href?.startsWith("http") || href?.startsWith("mailto");
    return (
      <a
        href={href}
        target={isExternal ? "_blank" : undefined}
        rel={isExternal ? "noopener noreferrer" : undefined}
        className="link font-medium"
        {...props}
      >
        {children}
      </a>
    );
  },
  p: ({ children }) => <p className="mb-2 leading-relaxed last:mb-0">{children}</p>,
  ul: ({ children }) => <ul className="mb-2 list-disc space-y-1 pl-5 marker:text-clay last:mb-0">{children}</ul>,
  ol: ({ children }) => <ol className="mb-2 list-decimal space-y-1 pl-5 marker:text-ink-muted last:mb-0">{children}</ol>,
  li: ({ children }) => <li className="pl-0.5">{children}</li>,
  strong: ({ children }) => <strong className="font-semibold text-ink">{children}</strong>
};

function Message({ msg }) {
  const isUser = msg.role === "user";
  
  // Detect if message is a fallback and clean it up for rendering
  const isFallback = msg.role === "assistant" && msg.content.includes("[SYSTEM_FALLBACK]");
  const cleanContent = isFallback
    ? msg.content.replace(/\n*---\n*\[SYSTEM_FALLBACK\]/, "").replace(/\[SYSTEM_FALLBACK\]/, "")
    : msg.content;

  return (
    <div className={`flex items-start gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
      {/* Avatar */}
      {!isUser && (
        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-clay-tint">
          <span className="material-symbols-outlined text-[15px] text-clay-strong">auto_awesome</span>
        </div>
      )}

      {/* User messages get a bubble; assistant replies read as plain text */}
      <div
        className={`text-[14px] leading-relaxed ${
          isUser
            ? "max-w-[80%] rounded-2xl rounded-br-md bg-cream px-4 py-2.5 text-ink"
            : "min-w-0 flex-1 pt-0.5 text-ink-soft"
        }`}
      >
        {msg.role === "assistant" && msg.content === "" ? (
          <div className="flex h-5 items-center gap-1" aria-label="AK Bot is typing">
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-clay/70 [animation-delay:0ms]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-clay/70 [animation-delay:150ms]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-clay/70 [animation-delay:300ms]" />
          </div>
        ) : (
          <>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={markdownComponents}
            >
              {cleanContent}
            </ReactMarkdown>
            {isFallback && (
              <>
                <hr className="my-3 border-t border-line" />
                <p className="text-[11px] italic leading-snug text-ink-muted">
                  Note: This is a pre-programmed fallback response because the AI models are currently offline or experiencing high demand.
                </p>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function ChatWindow({ onClose }) {
  const [messages, setMessages] = useState(() => {
    const saved = sessionStorage.getItem("chatbot_messages");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse saved chatbot messages:", e);
      }
    }
    return [
      {
        id: "welcome",
        role: "assistant",
        content:
          "Hi! I'm **AK Bot** 👋 — Adhirath's portfolio assistant. Ask me anything about his skills, projects, availability, or how to get in touch!",
      },
    ];
  });
  const [stateToken, setStateToken] = useState(() => sessionStorage.getItem("chatbot_state_token") || null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    sessionStorage.setItem("chatbot_messages", JSON.stringify(messages));
  }, [messages]);

  const handleClear = () => {
    if (window.confirm("Do you want to reset the conversation?")) {
      const initial = [
        {
          id: "welcome",
          role: "assistant",
          content:
            "Hi! I'm **AK Bot** 👋 — Adhirath's portfolio assistant. Ask me anything about his skills, projects, availability, or how to get in touch!",
        },
      ];
      setMessages(initial);
      setStateToken(null);
      sessionStorage.setItem("chatbot_messages", JSON.stringify(initial));
      sessionStorage.removeItem("chatbot_state_token");
    }
  };
  
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  // Typewriter and streaming references
  const targetTextRef = useRef("");
  const displayedTextRef = useRef("");
  const typewriterIntervalRef = useRef(null);
  const loadingRef = useRef(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (typewriterIntervalRef.current) clearInterval(typewriterIntervalRef.current);
    };
  }, []);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg = { id: Date.now(), role: "user", content: text };
    const botMsgId = Date.now() + 1;

    setMessages((m) => [...m, userMsg]);
    setInput("");
    setLoading(true);
    loadingRef.current = true;

    // Reset typewriter refs and clear any previous interval
    targetTextRef.current = "";
    displayedTextRef.current = "";
    if (typewriterIntervalRef.current) {
      clearInterval(typewriterIntervalRef.current);
      typewriterIntervalRef.current = null;
    }

    try {
      // Pre-add assistant message with empty content (renders bouncing dots)
      setMessages((m) => [...m, { id: botMsgId, role: "assistant", content: "" }]);

      await sendMessageStream(
        stateToken,
        text,
        (chunk) => {
          targetTextRef.current = chunk;
          
          // Start the typewriter loop if it's not already running
          if (!typewriterIntervalRef.current) {
            typewriterIntervalRef.current = setInterval(() => {
              const targetLen = targetTextRef.current.length;
              const currentLen = displayedTextRef.current.length;
              
              if (currentLen < targetLen) {
                const diff = targetLen - currentLen;
                // Adjust typing speed based on backlog size for a smooth paced effect
                const charsToAdd = diff > 40 ? 5 : diff > 15 ? 3 : 1;
                displayedTextRef.current += targetTextRef.current.slice(currentLen, currentLen + charsToAdd);
                
                setMessages((m) =>
                  m.map((msg) =>
                    msg.id === botMsgId ? { ...msg, content: displayedTextRef.current } : msg
                  )
                );
              } else if (!loadingRef.current) {
                // Stream ended and typewriter has fully caught up
                clearInterval(typewriterIntervalRef.current);
                typewriterIntervalRef.current = null;
              }
            }, 20);
          }
        },
        (newToken) => {
          if (newToken) {
            setStateToken(newToken);
            sessionStorage.setItem("chatbot_state_token", newToken);
          }
        }
      );

    } catch (err) {
      console.error(err);
      if (typewriterIntervalRef.current) {
        clearInterval(typewriterIntervalRef.current);
        typewriterIntervalRef.current = null;
      }
      // Remove empty bot message on error
      setMessages((m) => m.filter((msg) => msg.id !== botMsgId));
      setMessages((m) => [
        ...m,
        {
          id: Date.now() + 2,
          role: "assistant",
          content: "Sorry, something went wrong. Please try again.",
        },
      ]);
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const suggestions = ["Who is Adhirath?", "What's his tech stack?", "How do I reach him?"];

  return (
    <div className="flex h-[min(560px,calc(100dvh-7rem))] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-float sm:w-96">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-line bg-ivory px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-clay-tint">
            <span className="material-symbols-outlined text-[18px] text-clay-strong">auto_awesome</span>
          </div>
          <div>
            <p className="text-sm font-semibold leading-tight text-ink">AK Bot</p>
            <p className="text-xs leading-tight text-ink-muted">Ask about Adhirath&apos;s work</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={handleClear}
            className="flex h-8 w-8 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-cream hover:text-ink"
            title="Reset conversation"
            aria-label="Reset conversation"
          >
            <span className="material-symbols-outlined text-[18px]">restart_alt</span>
          </button>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-cream hover:text-ink"
            aria-label="Close chat"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 py-5">
        {messages.map((msg) => (
          <Message key={msg.id} msg={msg} />
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Suggestions (shown only initially) */}
      {messages.length === 1 && (
        <div className="flex shrink-0 flex-wrap gap-2 px-4 pb-3">
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => { setInput(s); inputRef.current?.focus(); }}
              className="rounded-full border border-line-strong bg-white px-3 py-1 text-xs text-ink-soft transition-colors hover:border-clay/50 hover:bg-clay-tint hover:text-clay-deep"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="flex shrink-0 flex-col border-t border-line px-3 py-3">
        <div className="flex items-end gap-2 rounded-2xl border border-line-strong bg-ivory py-1.5 pl-4 pr-1.5 transition focus-within:border-clay focus-within:ring-4 focus-within:ring-clay/15">
          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            maxLength={1000}
            placeholder="Ask me anything…"
            aria-label="Message AK Bot"
            className="max-h-32 flex-1 resize-none bg-transparent py-1.5 text-[14px] leading-relaxed text-ink placeholder:text-ink-faint focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || loading}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-clay-strong text-white transition hover:bg-clay-deep disabled:cursor-not-allowed disabled:bg-oat disabled:text-ink-faint"
            aria-label="Send message"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_upward</span>
          </button>
        </div>
        {input.length > 800 && (
          <div className="px-2 pt-1.5 text-right font-mono text-[10px] text-ink-muted">
            {input.length}/1000 characters
          </div>
        )}
      </div>
    </div>
  );
}
