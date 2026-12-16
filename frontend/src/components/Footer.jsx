import { Link } from "react-router-dom";
import { profile } from "../data/site";
import Monogram from "./Monogram";
import { hasPublishedPosts } from "../lib/posts";

const AI_INTERVIEWER_URL = "https://ai-interviewer.akdasgupta.in/?utm_source=portfolio&utm_medium=footer";

const siteLinks = [
  { label: "Home", to: "/" },
  { label: "Work", to: "/projects" },
  ...(hasPublishedPosts ? [{ label: "Writing", to: "/blog" }] : []),
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

export default function Footer() {
  return (
    <footer className="border-t border-line bg-paper">
      <div className="page-container grid gap-10 py-12 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="flex flex-col gap-4">
          <Link to="/" className="flex items-center gap-2.5 text-ink">
            <Monogram />
            <span className="text-[15px] font-semibold [font-stretch:112%]">{profile.shortName}</span>
          </Link>
          <p className="max-w-xs text-sm leading-relaxed text-ink-muted">
            {profile.role} building LLM-powered backends from {profile.location}.
          </p>
          <p className="text-sm text-ink-muted">
            Preparing for an interview?{" "}
            <a href={AI_INTERVIEWER_URL} target="_blank" rel="noopener" className="link">Try AI Interviewer</a>
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <span className="eyebrow">Site</span>
          <ul className="flex flex-col gap-2 text-sm">
            {siteLinks.map(({ label, to }) => (
              <li key={to}>
                <Link to={to} className="text-ink-soft hover:text-signal-strong">{label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-3">
          <span className="eyebrow">Elsewhere</span>
          <ul className="flex flex-col gap-2 text-sm">
            {profile.links.map(({ label, href }) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noopener noreferrer" className="text-ink-soft hover:text-signal-strong">
                  {label}
                </a>
              </li>
            ))}
            <li>
              <a href={`mailto:${profile.email}`} className="text-ink-soft hover:text-signal-strong">Email</a>
            </li>
            <li>
              <a href={profile.resume} target="_blank" rel="noopener noreferrer" className="text-ink-soft hover:text-signal-strong">
                Résumé
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="page-container flex flex-col gap-2 py-5 text-xs text-ink-muted sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <span>
            Designed and built by hand, with a little help from AI.{" "}
            <a href={profile.sourceRepo} target="_blank" rel="noopener noreferrer" className="link">
              View the source
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
