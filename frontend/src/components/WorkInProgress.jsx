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
  pageName = "This page",
  message,
  eta,
}) {
  const defaultMessage = `I'm still building the ${pageName} page. Check back soon.`;

  return (
    <section className="page-container flex flex-1 flex-col justify-center py-24 md:py-32">
      <PageMeta
        title={`${pageName}: coming soon`}
        description={`The ${pageName} page is under development. Check back soon.`}
      />

      <div className="flex max-w-2xl flex-col gap-6">
        <p className="eyebrow">Work in progress</p>
        <h1 className="heading-lg">{pageName}</h1>
        <p className="text-lede text-ink-muted">{message ?? defaultMessage}</p>

        {eta && (
          <dl className="grid grid-cols-[96px_minmax(0,1fr)] gap-4 border-t border-line pt-3">
            <dt className="text-sm text-ink-muted">Expected</dt>
            <dd className="text-[15px] text-ink">{eta}</dd>
          </dl>
        )}

        <div className="flex flex-wrap gap-3 border-t border-line pt-6">
          <Link to="/" className="btn-primary">Go to the home page</Link>
          <Link to="/contact" className="btn-secondary">Contact me</Link>
        </div>
      </div>
    </section>
  );
}
