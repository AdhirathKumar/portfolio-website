import { Link, useLocation } from "react-router-dom";
import PageMeta from "../components/PageMeta";

export default function NotFoundPage() {
  const { pathname } = useLocation();

  return (
    <section className="page-container flex flex-1 flex-col justify-center py-24 md:py-32">
      <PageMeta
        title="Page not found"
        description="The requested page could not be found."
        path="*"
      />
      <div className="flex max-w-2xl flex-col gap-6">
        <p className="data">
          404 <span className="text-ink-faint">/</span> {pathname}
        </p>
        <h1 className="heading-lg">Page not found</h1>
        <p className="text-lede text-ink-muted">
          This page doesn&apos;t exist or has moved. Try the home page or the list of projects.
        </p>
        <div className="flex flex-wrap gap-3 border-t border-line pt-6">
          <Link to="/" className="btn-primary">Go to the home page</Link>
          <Link to="/projects" className="btn-secondary">See projects</Link>
        </div>
      </div>
    </section>
  );
}
