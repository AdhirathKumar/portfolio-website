import { Link } from "react-router-dom";
import { profile, skillGroups } from "../data/site";

const glance = [
  { label: "Currently", value: "Software engineer, Tata Consultancy Services" },
  { label: "Focus", value: "LLM pipelines, agents and backend systems" },
  { label: "Studied", value: "Computer Science, Gayatri Vidya Parishad College of Engineering" },
  { label: "Based in", value: profile.location },
];

function ExtLink({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="link">
      {children}
    </a>
  );
}

export default function AboutSection() {
  return (
    <>
      <header className="page-container flex flex-col gap-5 pb-12 pt-16 md:pb-16 md:pt-24">
        <h1 className="heading-lg max-w-3xl">Hi, I&apos;m Adhirath. I build AI systems that ship.</h1>
        <p className="max-w-2xl text-lede text-ink-muted">
          I&apos;m an AI systems engineer in {profile.location}, working on LLM pipelines, agents and the backend
          systems around them.
        </p>
      </header>

      <section className="page-container grid items-start gap-12 border-t border-line pb-20 pt-12 md:pt-16 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-20">
        <div className="flex max-w-prose flex-col gap-5 text-ink-soft">
          <p>
            At <ExtLink href="https://www.tcs.com/">Tata Consultancy Services</ExtLink> I build production AI
            systems, automate complex workflows and deploy scalable backend architectures.
          </p>
          <p>
            I studied Computer Science at{" "}
            <ExtLink href="https://gvpce.ac.in/">Gayatri Vidya Parishad College of Engineering</ExtLink>, where I
            focused on engineering fundamentals and got hooked on building robust software systems.
          </p>
          <p>
            At TCS I engineer multi-stage LLM pipelines and agentic systems. I built an AI company intelligence
            platform that cut analysis time from <strong className="font-medium text-ink">1 hour to under 5 minutes</strong>{" "}
            per profile, and led the migration of a conversational agent from DeepSeek to Gemini. I also build
            backends for platforms serving 10,000+ users: serverless APIs and CI/CD pipelines across GCP and AWS.
          </p>
          <p>
            Outside work I build products from scratch.{" "}
            <ExtLink href="https://effective-weeks.akdasgupta.in">Effective Weeks</ExtLink> shows a human life as a
            grid of weeks, to nudge people to live with intention. A free{" "}
            <ExtLink href="https://ai-interviewer.akdasgupta.in">real-time AI mock interviewer</ExtLink> uses
            bidirectional WebSockets for speech-to-speech practice.
          </p>
          <p>
            I write about what I&apos;m learning on{" "}
            <ExtLink href="https://www.linkedin.com/in/adhirath-kumar/">LinkedIn</ExtLink> and keep my open-source
            code on <ExtLink href="https://github.com/AdhirathKumar">GitHub</ExtLink>.
          </p>
        </div>

        <aside aria-labelledby="glance-title" className="flex flex-col gap-6 lg:sticky lg:top-24">
          <h2 id="glance-title" className="text-base font-semibold text-ink">
            At a glance
          </h2>
          <dl className="border-b border-line">
            {glance.map(({ label, value }) => (
              <div key={label} className="grid grid-cols-[96px_minmax(0,1fr)] gap-4 border-t border-line py-3">
                <dt className="text-sm text-ink-muted">{label}</dt>
                <dd className="text-[15px] leading-snug text-ink">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap gap-3">
            <a href={profile.resume} download="Adhirath_Kumar_Dasgupta_Resume.pdf" className="btn-primary">
              Download résumé
            </a>
            <Link to="/contact" className="btn-secondary">
              Get in touch
            </Link>
          </div>
        </aside>
      </section>

      <section aria-labelledby="toolkit-title" className="border-t border-line">
        <div className="page-container flex flex-col gap-10 py-20 md:py-24">
          <h2 id="toolkit-title" className="heading">
            What I work with
          </h2>
          <dl className="border-b border-line">
            {skillGroups.map(({ label, items, highlight }) => (
              <div
                key={label}
                className="grid gap-1 border-t border-line py-4 md:grid-cols-[240px_minmax(0,1fr)] md:gap-8"
              >
                <dt className="font-medium text-ink">{label}</dt>
                <dd className={highlight ? "font-medium text-ink" : "text-ink-soft"}>{items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
