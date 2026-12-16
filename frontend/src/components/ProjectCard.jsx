import { Link } from "react-router-dom";
import ProjectArt from "./ProjectArt";

/** One project as a row: an illustration of what it does, then the evidence and links. */
export default function ProjectCard({ project, featured = false, headingLevel: Heading = "h3" }) {
  const { slug, title, tagline, desc, tags, link, caseStudy, status, accent } = project;

  return (
    <article className="grid gap-6 border-t border-line py-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-12 md:py-14">
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={-1}
        aria-hidden="true"
        className="block overflow-hidden rounded-md"
      >
        <ProjectArt slug={slug} accent={accent} className={featured ? "aspect-[16/10]" : "aspect-[16/9]"} />
      </a>

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-muted">
          {status && (
            <span className="inline-flex items-center gap-1.5 font-medium text-ok">
              <span className="h-1.5 w-1.5 rounded-full bg-ok" aria-hidden="true" />
              {status}
            </span>
          )}
          {featured && <span>Featured project</span>}
        </div>

        <Heading className="heading">{title}</Heading>
        <p className="text-lg text-ink-soft">{tagline}</p>
        <p className="max-w-prose text-ink-muted">{desc}</p>

        <p className="text-sm text-ink-muted">
          <span className="sr-only">Built with: </span>
          {tags.join(", ")}
        </p>

        <div className="mt-1 flex flex-wrap items-center gap-3">
          <a href={link} target="_blank" rel="noopener noreferrer" className="btn-secondary">
            Visit project
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              north_east
            </span>
            <span className="sr-only">(opens in a new tab)</span>
          </a>
          {caseStudy && (
            <Link to={caseStudy} className="btn py-2.5 text-signal hover:text-signal-strong">
              Read the case study
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
