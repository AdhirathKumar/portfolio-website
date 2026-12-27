import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import ProjectArt from "./ProjectArt";

const INTERVIEWER_HOST = "ai-interviewer.akdasgupta.in";
const INTERVIEWER_URL = `https://${INTERVIEWER_HOST}/?utm_source=portfolio&utm_medium=popup`;

const SEEN_KEY = "interview_nudge_seen_at";
const REPEAT_AFTER_MS = 30 * 24 * 60 * 60 * 1000;
const SHOW_AFTER_SECONDS = 20; // time with the tab in view, across pages
const QUIET_MS = 4000; // wait for a pause in clicking and typing

// The contact form shouldn't be interrupted, and the case study already links to the app
const SKIP_PATHS = ["/contact", "/projects/ai-interviewer"];

function seenRecently() {
  try {
    return Date.now() - Number(localStorage.getItem(SEEN_KEY)) < REPEAT_AFTER_MS;
  } catch {
    return true; // can't remember a dismissal, so don't risk showing it on every visit
  }
}

function markSeen() {
  try {
    localStorage.setItem(SEEN_KEY, String(Date.now()));
  } catch {
    // storage unavailable
  }
}

function visitorIsBusy() {
  return (
    sessionStorage.getItem("chatbot_open") === "true" ||
    document.activeElement?.matches("input, textarea") ||
    document.querySelector('[aria-busy="true"]') !== null
  );
}

/** A one-time popup pointing visitors with interviews coming up to the AI Interviewer. */
export default function InterviewNudge() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const dialogRef = useRef(null);
  const titleRef = useRef(null);
  const secondsRef = useRef(0);
  const skipped = SKIP_PATHS.includes(pathname.replace(/\/+$/, ""));

  useEffect(() => {
    if (open || skipped || seenRecently()) return;
    let lastInput = 0;
    const onInput = () => {
      lastInput = Date.now();
    };
    const timer = setInterval(() => {
      if (document.hidden) return;
      secondsRef.current += 1;
      if (secondsRef.current < SHOW_AFTER_SECONDS || Date.now() - lastInput < QUIET_MS || visitorIsBusy()) return;
      clearInterval(timer);
      if (seenRecently()) return; // shown in another tab, or they've already followed a link to the app
      markSeen();
      setOpen(true);
    }, 1000);
    window.addEventListener("pointerdown", onInput);
    window.addEventListener("keydown", onInput);
    return () => {
      clearInterval(timer);
      window.removeEventListener("pointerdown", onInput);
      window.removeEventListener("keydown", onInput);
    };
  }, [open, skipped]);

  // Anyone who opens the app from another link on the site doesn't need the popup
  useEffect(() => {
    const onClick = (e) => {
      if (e.target.closest?.("a")?.hostname === INTERVIEWER_HOST) markSeen();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (!open) return;
    dialogRef.current.showModal();
    titleRef.current.focus();
  }, [open]);

  if (!open) return null;

  const close = () => dialogRef.current?.close();

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="nudge-title"
      aria-describedby="nudge-text"
      onClose={() => setOpen(false)}
      onClick={(e) => e.target === e.currentTarget && close()}
      className="nudge m-auto max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-md overflow-y-auto rounded-md border border-line-strong bg-panel text-ink shadow-float"
    >
      <div className="relative">
        <ProjectArt slug="ai-interviewer" className="h-36 border-b border-line" />
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-line hover:text-ink"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            close
          </span>
        </button>
      </div>
      <div className="flex flex-col gap-5 p-6 sm:p-7">
        <div className="flex flex-col gap-2.5">
          <h2
            id="nudge-title"
            ref={titleRef}
            tabIndex={-1}
            className="heading focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
          >
            Interview coming up?
          </h2>
          <p id="nudge-text" className="text-base text-ink-soft">
            Practise out loud first. Paste the job description, talk through a 15-minute mock interview with an AI
            interviewer I built, and get a scorecard that quotes your own answers. It&apos;s free, once a day.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <a href={INTERVIEWER_URL} target="_blank" rel="noopener noreferrer" onClick={close} className="btn-accent py-3">
            Try a mock interview
          </a>
          <button type="button" onClick={close} className="btn-secondary py-3">
            Not right now
          </button>
        </div>
      </div>
    </dialog>
  );
}
