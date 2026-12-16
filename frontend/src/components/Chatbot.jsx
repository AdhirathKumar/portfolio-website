import { useState, useEffect, useRef, lazy, Suspense } from "react";

// The window (and react-markdown with it) is a separate chunk, fetched when the chat is first
// opened, or earlier when the button is hovered or focused.
const loadChatWindow = () => import("./ChatWindow");
const ChatWindow = lazy(loadChatWindow);

function ChatWindowFallback() {
  return (
    <div className="flex h-[min(560px,calc(100dvh-7rem))] w-[calc(100vw-2rem)] items-center justify-center rounded-md border border-line-strong bg-panel shadow-float sm:w-96">
      <div className="flex items-center gap-1" aria-label="Loading chat">
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-signal/70 [animation-delay:0ms]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-signal/70 [animation-delay:150ms]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-signal/70 [animation-delay:300ms]" />
      </div>
    </div>
  );
}

export default function Chatbot() {
  const [open, setOpen] = useState(() => {
    const saved = sessionStorage.getItem("chatbot_open");
    return saved === "true";
  });
  const [hasNewMessage, setHasNewMessage] = useState(() => {
    const saved = sessionStorage.getItem("chatbot_has_new");
    return saved !== "false";
  });
  const [highlightActive, setHighlightActive] = useState(false);
  const [everOpened, setEverOpened] = useState(open);
  if (open && !everOpened) setEverOpened(true);

  const containerRef = useRef(null);

  // Opening the chat clears the unread dot. Adjusting state during render (rather than in an
  // effect) avoids an extra render pass: https://react.dev/learn/you-might-not-need-an-effect
  if (open && hasNewMessage) setHasNewMessage(false);

  useEffect(() => {
    sessionStorage.setItem("chatbot_open", open);
  }, [open]);

  useEffect(() => {
    sessionStorage.setItem("chatbot_has_new", hasNewMessage);
  }, [hasNewMessage]);

  // Click outside to minimize chatbot
  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
    };
  }, [open]);

  // Listen to custom highlight trigger from Projects page
  useEffect(() => {
    const handleTriggerHighlight = () => {
      setOpen(true);
      setHighlightActive(true);
      
      const timer = setTimeout(() => {
        setHighlightActive(false);
      }, 4500); // 3 pulse cycles (1.5s each)
      
      return () => clearTimeout(timer);
    };

    window.addEventListener("trigger-chatbot-highlight", handleTriggerHighlight);
    return () => {
      window.removeEventListener("trigger-chatbot-highlight", handleTriggerHighlight);
    };
  }, []);

  // Listen to custom open trigger
  useEffect(() => {
    const handleOpenChat = () => {
      setOpen(true);
    };
    window.addEventListener("open-chatbot", handleOpenChat);
    return () => {
      window.removeEventListener("open-chatbot", handleOpenChat);
    };
  }, []);

  const handleOpen = () => {
    setOpen(true);
  };

  return (
    <div ref={containerRef} className="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {/* Chat window — slides up from FAB */}
      <div
        className={`transition-all duration-300 origin-bottom-right relative ${
          open
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
            : "opacity-0 scale-95 translate-y-4 pointer-events-none"
        }`}
      >
        {everOpened && (
          <Suspense fallback={<ChatWindowFallback />}>
            <ChatWindow onClose={() => setOpen(false)} />
          </Suspense>
        )}
        {highlightActive && (
          <div className="pointer-events-none absolute inset-0 z-10 rounded-md ring-2 ring-signal ring-offset-2 ring-offset-paper" />
        )}
      </div>

      {/* FAB */}
      <button
        onClick={open ? () => setOpen(false) : handleOpen}
        onMouseEnter={loadChatWindow}
        onFocus={loadChatWindow}
        aria-label={open ? "Close chat" : "Open chat"}
        className={`pointer-events-auto relative flex h-14 w-14 items-center justify-center rounded-md bg-ink text-paper shadow-float transition-all duration-300 hover:bg-ink-soft ${
          open ? "" : "hover:-translate-y-0.5"
        } ${highlightActive && !open ? "ring-2 ring-signal ring-offset-2 ring-offset-paper" : ""}`}
      >
        <span
          className={`material-symbols-outlined text-[24px] transition-all duration-300 ${
            open ? "opacity-0 scale-75 absolute" : "opacity-100 scale-100"
          }`}
        >
          forum
        </span>
        <span
          className={`material-symbols-outlined text-[22px] transition-all duration-300 ${
            open ? "opacity-100 scale-100" : "opacity-0 scale-75 absolute"
          }`}
        >
          keyboard_arrow_down
        </span>

        {/* Unread dot */}
        {hasNewMessage && !open && (
          <span className="absolute right-0.5 top-0.5 h-3.5 w-3.5 rounded-full border-2 border-paper bg-signal" />
        )}
      </button>
    </div>
  );
}
