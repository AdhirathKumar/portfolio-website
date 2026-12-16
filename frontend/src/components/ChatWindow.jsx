// The chat panel itself. Loaded on demand by Chatbot.jsx: react-markdown is most of its weight,
// and most visitors never open the chat. Shares its conversation with the home page's AK Bot panel.
import { useState, useEffect, useRef } from "react";
import { sendMessageStream } from "../api/chat";
import {
  SYNC_EVENT,
  WELCOME_MESSAGE,
  loadMessages,
  loadToken,
  parseReply,
  saveConversation,
} from "../lib/chatStore";
import MarkdownAnswer from "./MarkdownAnswer";

function Message({ msg }) {
  const isUser = msg.role === "user";
  const { text, isFallback } = parseReply(msg.content);

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[82%] rounded-md bg-well px-3.5 py-2.5 text-[14px] leading-relaxed text-ink">
          {msg.content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-signal" aria-hidden="true" />
      <div className="min-w-0 flex-1 text-[14px] leading-relaxed text-ink-soft">
        {msg.content === "" ? (
          <span className="text-ink-faint">Waiting for the first word…</span>
        ) : (
          <>
            <MarkdownAnswer>{text}</MarkdownAnswer>
            {isFallback && (
              <p className="mt-2 text-[12px] leading-snug text-amber-strong">
                The AI models were busy, so this answer came from a simple local responder.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function ChatWindow({ onClose }) {
  const [messages, setMessages] = useState(loadMessages);
  const [stateToken, setStateToken] = useState(loadToken);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  // Typewriter and streaming references
  const targetTextRef = useRef("");
  const displayedTextRef = useRef("");
  const typewriterIntervalRef = useRef(null);
  const loadingRef = useRef(false);

  useEffect(() => {
    saveConversation(messages, undefined);
  }, [messages]);

  // Pick up questions asked from the home page panel
  useEffect(() => {
    const onSync = () => {
      setMessages(loadMessages());
      setStateToken(loadToken());
    };
    window.addEventListener(SYNC_EVENT, onSync);
    return () => window.removeEventListener(SYNC_EVENT, onSync);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    return () => {
      if (typewriterIntervalRef.current) clearInterval(typewriterIntervalRef.current);
    };
  }, []);

  const handleClear = () => {
    if (window.confirm("Start a new conversation? This clears the current one.")) {
      const initial = [WELCOME_MESSAGE];
      setMessages(initial);
      setStateToken(null);
      saveConversation(initial, null);
    }
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg = { id: Date.now(), role: "user", content: text };
    const botMsgId = Date.now() + 1;

    setMessages((m) => [...m, userMsg, { id: botMsgId, role: "assistant", content: "" }]);
    setInput("");
    setLoading(true);
    loadingRef.current = true;

    targetTextRef.current = "";
    displayedTextRef.current = "";
    if (typewriterIntervalRef.current) {
      clearInterval(typewriterIntervalRef.current);
      typewriterIntervalRef.current = null;
    }

    try {
      await sendMessageStream(
        stateToken,
        text,
        (chunk) => {
          targetTextRef.current = chunk;
          if (!typewriterIntervalRef.current) {
            typewriterIntervalRef.current = setInterval(() => {
              const targetLen = targetTextRef.current.length;
              const currentLen = displayedTextRef.current.length;
              if (currentLen < targetLen) {
                const diff = targetLen - currentLen;
                // Catch up faster when there's a backlog, for a smooth pace
                const charsToAdd = diff > 40 ? 5 : diff > 15 ? 3 : 1;
                displayedTextRef.current += targetTextRef.current.slice(currentLen, currentLen + charsToAdd);
                setMessages((m) =>
                  m.map((msg) => (msg.id === botMsgId ? { ...msg, content: displayedTextRef.current } : msg)),
                );
              } else if (!loadingRef.current) {
                clearInterval(typewriterIntervalRef.current);
                typewriterIntervalRef.current = null;
              }
            }, 20);
          }
        },
        (newToken) => {
          if (newToken) {
            setStateToken(newToken);
            saveConversation(loadMessages(), newToken);
          }
        },
      );
    } catch (err) {
      console.error(err);
      if (typewriterIntervalRef.current) {
        clearInterval(typewriterIntervalRef.current);
        typewriterIntervalRef.current = null;
      }
      setMessages((m) => [
        ...m.filter((msg) => msg.id !== botMsgId),
        {
          id: Date.now() + 2,
          role: "assistant",
          content: "AK Bot couldn't be reached. Check your connection and send your message again.",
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
    <div
      role="dialog"
      aria-label="Chat with AK Bot"
      className="flex h-[min(560px,calc(100dvh-7rem))] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-md border border-line-strong bg-panel shadow-float sm:w-96"
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-line px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-ok" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold leading-tight text-ink">AK Bot</p>
            <p className="text-xs leading-tight text-ink-muted">Answers about Adhirath&apos;s work</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={handleClear}
            className="flex h-8 w-8 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-well hover:text-ink"
            title="Start a new conversation"
            aria-label="Start a new conversation"
          >
            <span className="material-symbols-outlined text-[18px]">restart_alt</span>
          </button>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-well hover:text-ink"
            aria-label="Close chat"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 py-5" aria-live="polite" aria-busy={loading}>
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
              onClick={() => {
                setInput(s);
                inputRef.current?.focus();
              }}
              className="rounded-md border border-line bg-paper px-2.5 py-1 text-xs text-ink-soft transition-colors hover:border-signal/50 hover:text-signal-strong"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="flex shrink-0 flex-col border-t border-line p-3">
        <div className="flex items-end gap-2 rounded-md border border-line-strong bg-paper py-1.5 pl-3 pr-1.5 transition focus-within:border-signal focus-within:ring-4 focus-within:ring-signal/15">
          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            maxLength={1000}
            placeholder="Ask about his work…"
            aria-label="Message AK Bot"
            className="max-h-32 flex-1 resize-none bg-transparent py-1.5 text-[14px] leading-relaxed text-ink placeholder:text-ink-faint focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || loading}
            className="h-8 shrink-0 rounded bg-ink px-3 text-[13px] font-medium text-paper transition hover:bg-ink-soft disabled:cursor-not-allowed disabled:bg-well disabled:text-ink-faint"
          >
            Send
          </button>
        </div>
        {input.length > 800 && (
          <div className="px-1 pt-1.5 text-right font-mono text-[10px] text-ink-muted">{input.length}/1000 characters</div>
        )}
      </div>
    </div>
  );
}
