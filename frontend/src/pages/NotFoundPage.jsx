import { Link } from "react-router-dom";
import PageMeta from "../components/PageMeta";

export default function NotFoundPage() {
  return (
    <section className="page-container flex flex-1 items-center justify-center py-24">
      <PageMeta
        title="404 - Page Not Found"
        description="The requested page could not be found."
        path="*"
      />
      <div className="flex max-w-md flex-col items-center gap-6 text-center">
        <span className="font-serif text-[7rem] font-normal italic leading-none text-clay md:text-[9rem]">404</span>
        <div className="flex flex-col gap-3">
          <h1 className="font-serif text-3xl text-ink">This page wandered off.</h1>
          <p className="text-lg leading-relaxed text-ink-muted">
            The page you&apos;re looking for doesn&apos;t exist or has moved. Let&apos;s get you back on track.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-primary">Return home</Link>
          <Link to="/projects" className="btn-secondary">View projects</Link>
        </div>
      </div>
    </section>
  );
}
