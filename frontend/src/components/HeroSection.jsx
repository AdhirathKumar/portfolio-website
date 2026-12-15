import { Link } from "react-router-dom";
import { profile } from "../data/site";

function openChatbot() {
  window.dispatchEvent(new CustomEvent("open-chatbot"));
}

function ChatPreview() {
  return (
    <div className="relative mx-auto w-full max-w-md animate-fade-up [animation-delay:150ms]">
      {/* Soft wash behind the card */}
      <div className="absolute -inset-8 -z-10 rounded-[3rem] bg-[radial-gradient(60%_60%_at_60%_40%,rgba(217,119,87,0.18),transparent_70%)]" />

      <div className="card overflow-hidden bg-white shadow-float">
        <div className="flex items-center gap-2.5 border-b border-line px-5 py-3.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-clay-tint">
            <span className="material-symbols-outlined text-[16px] text-clay-strong">auto_awesome</span>
          </span>
          <span className="text-sm font-medium text-ink">AK Bot</span>
          <span className="ml-auto inline-flex items-center gap-1.5 text-xs text-ink-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-olive" /> Online
          </span>
        </div>

        <div className="flex flex-col gap-4 px-5 py-5 text-[15px] leading-relaxed">
          <div className="self-end rounded-2xl rounded-br-md bg-cream px-4 py-2.5 text-ink">
            What does Adhirath work on?
          </div>
          <div className="text-ink-soft">
            He builds production LLM systems — multi-stage pipelines, agents, and the FastAPI backends behind
            them. His latest cut company analysis from{" "}
            <span className="font-medium text-ink">an hour to under five minutes</span>.
            <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 animate-blink bg-clay" />
          </div>
        </div>

        <button
          type="button"
          onClick={openChatbot}
          className="group flex w-full items-center gap-3 border-t border-line bg-ivory px-5 py-3.5 text-left text-sm text-ink-muted transition-colors hover:bg-cream"
        >
          Ask me anything about his work…
          <span className="ml-auto flex h-8 w-8 items-center justify-center rounded-full bg-clay-strong text-white transition-transform group-hover:scale-105">
            <span className="material-symbols-outlined text-[18px]">arrow_upward</span>
          </span>
        </button>
      </div>
    </div>
  );
}

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      <div className="page-container grid items-center gap-14 py-16 md:py-24 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div className="flex animate-fade-up flex-col gap-7">
          <span className="eyebrow inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-clay" />
            {profile.role} · {profile.location}
          </span>

          <h1 className="font-serif text-display text-ink">
            I build the backend systems that make{" "}
            <em className="font-normal text-clay-strong">LLMs</em> useful.
          </h1>

          <p className="max-w-xl text-lg leading-relaxed text-ink-muted md:text-xl">
            Hi, I&apos;m Adhirath. I design production-ready AI agents, data pipelines and APIs for complex
            enterprise workflows — reliable, observable and fast.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link to="/projects" className="btn-primary">
              See my work
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </Link>
            <a href={profile.resume} download="Adhirath_Kumar_Dasgupta_Resume.pdf" className="btn-secondary">
              Download résumé
              <span className="material-symbols-outlined text-[18px]">download</span>
            </a>
          </div>
        </div>

        <ChatPreview />
      </div>
    </section>
  );
}
