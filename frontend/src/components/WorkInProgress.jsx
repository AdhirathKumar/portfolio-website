import { Link } from "react-router-dom";
import PageMeta from "./PageMeta";

/**
 * WorkInProgress — drop-in replacement for any page while under development.
 *
 * Usage in App.jsx:
 *   <Route path="/projects" element={<WorkInProgress pageName="Projects" />} />
 *
 * Props:
 *   pageName  {string}  - Human-readable name of the page, shown in the title.
 *   message   {string}  - Optional custom description.
 *   eta       {string}  - Optional estimated availability e.g. "Late July 2026".
 */
export default function WorkInProgress({
  pageName = "This Page",
  message,
  eta,
}) {
  const defaultMessage = `The ${pageName} section is currently being worked on. It will be ready soon — check back in a little while.`;

  return (
    <section className="page-container flex flex-1 items-center justify-center py-24">
      <PageMeta
        title={`${pageName} — Coming Soon`}
        description={`The ${pageName} page is currently under development. Check back soon.`}
      />

      <div className="card flex w-full max-w-lg flex-col items-center gap-6 bg-white p-10 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-clay-tint">
          <span className="material-symbols-outlined text-[30px] text-clay-strong">construction</span>
        </span>

        <div className="flex flex-col gap-3">
          <span className="eyebrow">Work in progress</span>
          <h1 className="font-serif text-4xl text-ink">{pageName}</h1>
          <p className="text-lg leading-relaxed text-ink-muted">{message ?? defaultMessage}</p>
        </div>

        {eta && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-4 py-1.5 text-sm text-ink-muted">
            <span className="material-symbols-outlined text-[16px] text-clay-strong">schedule</span>
            Expected: <span className="font-medium text-ink">{eta}</span>
          </span>
        )}

        <div className="flex flex-wrap justify-center gap-3 border-t border-line pt-6">
          <Link to="/" className="btn-primary">Back to home</Link>
          <Link to="/contact" className="btn-secondary">Get notified</Link>
        </div>
      </div>
    </section>
  );
}
