import { Link } from "react-router-dom";
import Chip from "./Chip";
import SectionHeader from "./SectionHeader";
import { profile, skillGroups } from "../data/site";

const glance = [
  { label: "Currently", value: "Software Engineer, Tata Consultancy Services" },
  { label: "Focus", value: "LLM pipelines, agents & backend systems" },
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
      <section className="page-container flex flex-col gap-5 pb-12 pt-16 md:pt-24">
        <span className="eyebrow">About</span>
        <h1 className="max-w-3xl font-serif text-title-lg text-ink">
          Hi, I&apos;m Adhirath — an engineer who likes AI best when it&apos;s <em className="text-clay-strong">shipped</em>.
        </h1>
      </section>

      <section className="page-container grid items-start gap-12 pb-20 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-20">
        <div className="flex max-w-prose flex-col gap-5 text-lg leading-[1.75] text-ink-soft">
          <p>
            I&apos;m a software engineer at{" "}
            <ExtLink href="https://www.tcs.com/">Tata Consultancy Services</ExtLink>, building production-grade AI
            systems, automating complex workflows, and deploying scalable backend architectures.
          </p>
          <p>
            My journey started at{" "}
            <ExtLink href="https://gvpce.ac.in/">Gayatri Vidya Parishad College of Engineering</ExtLink>, where I
            studied Computer Science. I focused deeply on engineering fundamentals there and developed a passion for
            building robust software systems.
          </p>
          <p>
            At TCS, I engineer multi-stage LLM pipelines and agentic systems. I built an AI company intelligence
            platform that reduced analysis time from <strong className="font-medium text-ink">1 hour to under 5 minutes</strong>{" "}
            per profile, and led the migration of a conversational agent from DeepSeek to Gemini. I&apos;m also a
            backend developer for platforms scaling to 10,000+ users, architecting serverless APIs and streamlining
            CI/CD pipelines across GCP and AWS.
          </p>
          <p>
            Outside of my day job, I love building products from scratch. I built{" "}
            <ExtLink href="https://effective-weeks.akdasgupta.in">Effective Weeks</ExtLink> — a visualization grid of a
            human life to nudge people to live with intention — and a free{" "}
            <ExtLink href="https://ai-interviewer.akdasgupta.in">real-time AI mock interviewer</ExtLink> that uses
            bidirectional WebSockets for seamless speech-to-speech interaction.
          </p>
          <p>
            I share my learning and experiments on{" "}
            <ExtLink href="https://www.linkedin.com/in/adhirath-kumar/">LinkedIn</ExtLink>, and keep my open-source
            code on <ExtLink href="https://github.com/AdhirathKumar">GitHub</ExtLink>.
          </p>
        </div>

        <aside className="card flex flex-col gap-6 bg-white p-7 lg:sticky lg:top-24">
          <span className="eyebrow">At a glance</span>
          <dl className="flex flex-col gap-5">
            {glance.map(({ label, value }) => (
              <div key={label} className="flex flex-col gap-1">
                <dt className="text-xs font-medium uppercase tracking-wider text-ink-muted">{label}</dt>
                <dd className="text-[15px] leading-snug text-ink">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-col gap-2 border-t border-line pt-6">
            <a href={profile.resume} download="Adhirath_Kumar_Dasgupta_Resume.pdf" className="btn-primary w-full">
              Download résumé
              <span className="material-symbols-outlined text-[18px]">download</span>
            </a>
            <Link to="/contact" className="btn-secondary w-full">Get in touch</Link>
          </div>
        </aside>
      </section>

      <section className="border-t border-line bg-cream/60">
        <div className="page-container flex flex-col gap-12 py-20">
          <SectionHeader eyebrow="Toolkit" title="What I work with." />
          <div className="grid gap-x-12 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
            {skillGroups.map(({ label, items, highlight }) => (
              <div key={label} className="flex flex-col gap-4">
                <h3 className="border-b border-line pb-3 font-serif text-xl text-ink">{label}</h3>
                <div className="flex flex-wrap gap-2">
                  {items.map((item) => (
                    <Chip key={item} tone={highlight ? "accent" : "neutral"}>{item}</Chip>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
