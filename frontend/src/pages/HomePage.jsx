import { Link } from "react-router-dom";
import HeroSection from "../components/HeroSection";
import PageMeta from "../components/PageMeta";
import ProjectCard from "../components/ProjectCard";
import SectionHeader from "../components/SectionHeader";
import FocusGlyph from "../components/FocusGlyph";
import SignalField from "../components/SignalField";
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
    <section className="page-container" aria-label="Results">
      <dl className="grid border-y border-line md:grid-cols-3">
        {highlights.map(({ value, label }, i) => (
          <div
            key={value}
            className={`flex flex-col gap-2 py-8 md:px-8 md:first:pl-0 md:last:pr-0 ${
              i > 0 ? "border-t border-line md:border-l md:border-t-0" : ""
            }`}
          >
            <dt className="order-2 max-w-[34ch] text-[15px] text-ink-muted">{label}</dt>
            <dd className="heading order-1">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function FocusAreas() {
  return (
    <section className="page-container flex flex-col gap-12 py-24 md:py-28">
      <SectionHeader title="From prompt to production">
        Most of my work lives where language models meet real systems: the pipelines, services and
        infrastructure that turn a clever demo into something a team can rely on.
      </SectionHeader>

      <div className="grid gap-x-10 gap-y-10 md:grid-cols-3">
        {focusAreas.map(({ title, desc }, i) => (
          <div key={title} className="flex flex-col gap-3 border-t-2 border-ink pt-5">
            <FocusGlyph kind={["pipeline", "api", "delivery"][i]} />
            <h3 className="text-xl font-semibold [font-stretch:112%]">{title}</h3>
            <p className="text-[15px] text-ink-muted">{desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function SelectedWork() {
  return (
    <section className="page-container flex flex-col gap-4 pb-12">
      <SectionHeader
        title="Things I've built on my own time"
        action={
          <Link to="/projects" className="btn-secondary">
            All projects
          </Link>
        }
      >
        Small products I own end to end, from the idea to the deploy.
      </SectionHeader>
      <div className="mt-6 border-b border-line">
        {projects.map((p, i) => (
          <ProjectCard key={p.slug} project={p} featured={i === 0} />
        ))}
      </div>
    </section>
  );
}

function ClosingCta() {
  return (
    <section className="relative isolate overflow-hidden bg-night text-night-text">
      <div className="night-field absolute inset-0 -z-10">
        <SignalField tone="night" spacing={32} maxPackets={12} />
      </div>
      <div className="page-container flex flex-col gap-8 py-20 md:flex-row md:items-end md:justify-between md:py-24">
        <div className="flex max-w-2xl flex-col gap-4">
          <h2 className="heading-lg reveal text-night-text">Need someone who can ship the model and the backend?</h2>
          <p className="text-lede text-night-muted">
            I&apos;m open to conversations about full-time roles in AI and backend engineering.
          </p>
        </div>
        <Link to="/contact" className="btn shrink-0 bg-night-text text-night hover:bg-white">
          Start a conversation
        </Link>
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
