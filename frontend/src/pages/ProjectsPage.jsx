import PageMeta from "../components/PageMeta";
import ProjectCard from "../components/ProjectCard";
import { projects } from "../data/site";

export default function ProjectsPage() {
  return (
    <>
      <PageMeta
        title="Projects"
        description="Projects by Adhirath Kumar Dasgupta — a real-time AI mock interviewer, Effective Weeks, and MarkdownConvert."
        path="/projects"
      />

      <section className="page-container flex flex-col gap-5 pb-10 pt-16 md:pt-24">
        <h1 className="heading-lg max-w-3xl">Small products, built end to end</h1>
        <p className="max-w-2xl text-lede text-ink-muted">
          Side projects where I own everything from the idea to the deploy. All three are live.
        </p>
      </section>

      <section className="page-container border-b border-line pb-4" aria-label="Projects">
        {projects.map((p, i) => (
          <ProjectCard key={p.slug} project={p} featured={i === 0} headingLevel="h2" />
        ))}
      </section>
      <div className="pb-24" />
    </>
  );
}
