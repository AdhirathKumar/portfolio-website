import { Link } from "react-router-dom";
import HeroSection from "../components/HeroSection";
import PageMeta from "../components/PageMeta";
import ProjectCard from "../components/ProjectCard";
import SectionHeader from "../components/SectionHeader";
import { focusAreas, highlights, projects } from "../data/site";

const homeJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "mainEntity": {
    "@type": "Person",
    "@id": "https://akdasgupta.in/#person",
    "name": "Adhirath Kumar Dasgupta",
    "jobTitle": "AI Systems Engineer",
  },
};

function Highlights() {
  return (
    <section className="page-container">
      <dl className="grid divide-y divide-line border-y border-line md:grid-cols-3 md:divide-x md:divide-y-0">
        {highlights.map(({ value, label }) => (
          <div key={value} className="flex flex-col gap-2 py-8 md:px-8 md:first:pl-0 md:last:pr-0">
            <dt className="order-2 text-[15px] leading-relaxed text-ink-muted">{label}</dt>
            <dd className="order-1 font-serif text-4xl text-ink">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function FocusAreas() {
  return (
    <section className="page-container flex flex-col gap-12 py-24">
      <SectionHeader eyebrow="What I do" title="From prompt to production.">
        Most of my work lives where language models meet real systems — the pipelines, services and
        infrastructure that turn a clever demo into something a team can rely on.
      </SectionHeader>

      <div className="grid gap-5 md:grid-cols-3">
        {focusAreas.map(({ icon, title, desc }) => (
          <div key={title} className="card flex flex-col gap-4 p-7">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cream">
              <span className="material-symbols-outlined text-[22px] text-clay-strong">{icon}</span>
            </span>
            <h3 className="font-serif text-2xl text-ink">{title}</h3>
            <p className="text-[15px] leading-relaxed text-ink-muted">{desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function SelectedWork() {
  return (
    <section className="border-y border-line bg-cream/60">
      <div className="page-container flex flex-col gap-12 py-24">
        <SectionHeader
          eyebrow="Selected work"
          title="Things I've built on my own time."
          action={
            <Link to="/projects" className="btn-secondary">
              All projects
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </Link>
          }
        />
        <div className="grid gap-6 md:grid-cols-2">
          {projects.map((p, i) => (
            <div key={p.slug} className={i === 0 ? "md:col-span-2" : ""}>
              <ProjectCard project={p} featured={i === 0} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ClosingCta() {
  return (
    <section className="page-container py-24">
      <div className="relative overflow-hidden rounded-3xl bg-night px-8 py-14 text-night-text md:px-14 md:py-16">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-clay/25 blur-3xl" aria-hidden="true" />
        <div className="relative flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="flex max-w-xl flex-col gap-4">
            <span className="font-mono text-eyebrow uppercase text-night-muted">Open to opportunities</span>
            <h2 className="font-serif text-title text-night-text">
              Hiring for a team that needs an LLM <em className="text-night-clay">and</em> a solid backend?
            </h2>
            <p className="text-lg leading-relaxed text-night-muted">
              I&apos;m open to conversations about full-time roles in AI and backend engineering.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/contact" className="btn bg-ivory text-ink hover:bg-white">
              Start a conversation
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      <PageMeta
        description="AI Systems Engineer specialising in LLM integrations, AI agents, RAG systems, and scalable backend architectures. Based in Hyderabad, India."
        path="/"
        jsonLd={homeJsonLd}
      />
      <HeroSection />
      <Highlights />
      <FocusAreas />
      <SelectedWork />
      <ClosingCta />
    </>
  );
}
