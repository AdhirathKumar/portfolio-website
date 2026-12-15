import { Link } from "react-router-dom";
import Chip from "./Chip";
import ProjectArt from "./ProjectArt";

export default function ProjectCard({ project, featured = false, headingLevel: Heading = "h3" }) {
  const { slug, title, tagline, desc, tags, link, caseStudy, status, accent } = project;

  return (
    <article className="card card-hover group relative flex h-full flex-col overflow-hidden">
      <ProjectArt slug={slug} accent={accent} className={`border-b border-line ${featured ? "aspect-[16/7] sm:aspect-[3/1] lg:aspect-[4/1]" : "aspect-[16/7]"}`} />

      <div className="flex flex-1 flex-col gap-3 p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-muted">
            {featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-clay/15 px-2.5 py-0.5 text-xs font-medium text-clay-strong">
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">star</span>
                Featured
              </span>
            )}
            {tagline}
          </span>
          {status && (
            <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-olive">
              <span className="h-1.5 w-1.5 rounded-full bg-olive" />
              {status}
            </span>
          )}
        </div>

        <Heading className="font-serif text-2xl leading-tight text-ink transition-colors group-hover:text-clay-strong">
          {title}
        </Heading>

        <p className="flex-1 text-[15px] leading-relaxed text-ink-muted">{desc}</p>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {tags.map((t) => (
            <Chip key={t} className="!px-2.5 !py-0.5 !text-xs">{t}</Chip>
          ))}
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2">
          {/* Stretched link: its ::after covers the card, so the whole card opens the project */}
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm font-medium text-ink after:absolute after:inset-0 after:content-['']"
          >
            Visit project
            <span className="material-symbols-outlined text-[18px] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
              arrow_outward
            </span>
          </a>
          {caseStudy && (
            <Link to={caseStudy} className="relative z-10 inline-flex items-center gap-1 text-sm font-medium text-clay-strong hover:text-clay-deep">
              Read the case study
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
