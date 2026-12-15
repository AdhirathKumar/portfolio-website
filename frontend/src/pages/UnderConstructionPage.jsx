import PageMeta from "../components/PageMeta";
import Monogram from "../components/Monogram";
import { profile } from "../data/site";

/**
 * Site-wide "under construction" page, shown on every route while
 * SITE_UNDER_CONSTRUCTION is true in App.jsx.
 */
export default function UnderConstructionPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-ivory px-6 py-16">
      <PageMeta
        title="Under construction"
        description={`${profile.name}'s portfolio is being rebuilt. Check back soon.`}
      />

      <div className="card flex w-full max-w-lg flex-col items-center gap-6 bg-white p-10 text-center">
        <Monogram className="h-12 w-12 text-[22px]" />

        <div className="flex flex-col gap-3">
          <span className="eyebrow inline-flex items-center justify-center gap-1.5">
            <span className="material-symbols-outlined text-[16px] text-clay-strong" aria-hidden="true">
              construction
            </span>
            Under construction
          </span>
          <h1 className="font-serif text-4xl text-ink">{profile.name}</h1>
          <p className="text-lg leading-relaxed text-ink-muted">
            I&apos;m rebuilding this site and it will be back soon. In the meantime, you can
            still reach me by email or find me on GitHub and LinkedIn.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 border-t border-line pt-6">
          <a href={`mailto:${profile.email}`} className="btn-primary">
            Email me
          </a>
          {profile.links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </main>
  );
}
