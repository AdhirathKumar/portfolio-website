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

      <section className="page-container flex flex-col gap-5 pb-12 pt-16 md:pt-24">
        <span className="eyebrow">Projects</span>
        <h1 className="max-w-3xl font-serif text-title-lg text-ink">
          Small products, built end to end.
        </h1>
        <p className="max-w-2xl text-lg leading-relaxed text-ink-muted">
          Side projects where I own everything from the idea to the deploy.
        </p>
      </section>

      <section className="page-container grid gap-6 pb-24 sm:grid-cols-2">
        {projects.map((p, i) => (
          <div key={p.slug} className={i === 0 ? "sm:col-span-2" : ""}>
            <ProjectCard project={p} featured={i === 0} headingLevel="h2" />
          </div>
        ))}
      </section>
    </>
  );
}
