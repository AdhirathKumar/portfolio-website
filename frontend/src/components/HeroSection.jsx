import { Link } from "react-router-dom";
import { profile } from "../data/site";
import AskPanel from "./AskPanel";
import SignalField from "./SignalField";
import StreamHeadline from "./StreamHeadline";

export default function HeroSection() {
  return (
    <section className="hero relative isolate overflow-hidden border-b border-line">
      {/* The live request field. Faded out under the text so the headline stays crisp. */}
      <div className="hero-field absolute inset-0 -z-10">
        <SignalField />
      </div>

      <div className="page-container flex flex-col gap-10 pb-16 pt-14 md:gap-14 md:pb-24 md:pt-24">
        <StreamHeadline className="max-w-[15ch] sm:max-w-none" />

        <div className="hero-settle grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div className="flex flex-col gap-7">
            <p className="text-lede text-ink-soft">
              I&apos;m Adhirath, an AI systems engineer in {profile.location.split(",")[0]}. I design
              production AI agents, data pipelines and the APIs behind them, built to be reliable,
              observable and fast.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link to="/projects" className="btn-primary">
                See my work
              </Link>
              <a href={profile.resume} download="Adhirath_Kumar_Dasgupta_Resume.pdf" className="btn-secondary bg-paper/70 backdrop-blur-sm">
                Download résumé
              </a>
            </div>
            <p className="hidden max-w-[40ch] text-sm text-ink-muted lg:block">
              Behind this page: requests in flight. Amber ones are waiting on a model, blue ones are streaming.
              Ask AK Bot something and watch the traffic pick up.
            </p>
          </div>

          <AskPanel />
        </div>
      </div>
    </section>
  );
}
