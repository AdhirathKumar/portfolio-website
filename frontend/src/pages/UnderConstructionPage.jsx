import PageMeta from "../components/PageMeta";
import Monogram from "../components/Monogram";
import { profile } from "../data/site";

/**
 * Site-wide "under construction" page, shown on every route while
 * SITE_UNDER_CONSTRUCTION is true in App.jsx.
 */
export default function UnderConstructionPage() {
  return (
    <main className="flex min-h-screen flex-col justify-center bg-paper py-16">
      <PageMeta
        title="Under construction"
        description={`${profile.name}'s portfolio is being rebuilt. Check back soon.`}
      />

      <div className="page-container">
        <div className="flex max-w-2xl flex-col gap-6">
          <Monogram className="h-10 w-10 text-[18px]" />

          <div className="flex flex-col gap-4">
            <p className="eyebrow">Under construction</p>
            <h1 className="heading-lg">{profile.name}</h1>
            <p className="text-lede text-ink-muted">
              I&apos;m rebuilding this site and it will be back soon. Until then, you can email me or find me
              on GitHub and LinkedIn.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 border-t border-line pt-6">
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
                <span className="material-symbols-outlined text-[16px] text-ink-muted" aria-hidden="true">
                  north_east
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
