import { Link } from "react-router-dom";
import PageMeta from "../components/PageMeta";
import { posts, formatDate } from "../lib/posts";

export default function BlogPage() {
  return (
    <>
      <PageMeta
        title="Writing"
        description="Notes from building LLM systems and backends: real-time voice AI, stateless chat, and the details that make them work."
        path="/blog"
      />

      <section className="page-container flex flex-col gap-5 pb-12 pt-16 md:pt-24">
        <span className="eyebrow">Writing</span>
        <h1 className="max-w-3xl font-serif text-title-lg text-ink">Notes from the build.</h1>
        <p className="max-w-2xl text-lg leading-relaxed text-ink-muted">
          How the things on this site actually work, written up from the code.
        </p>
      </section>

      <section className="page-container pb-24">
        {posts.length === 0 ? (
          <p className="text-ink-muted">Nothing published yet.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-line border-y border-line">
            {posts.map((p) => (
              <li key={p.slug}>
                <Link to={`/blog/${p.slug}`} className="group grid gap-2 py-8 md:grid-cols-[10rem_1fr] md:gap-8">
                  <span className="font-mono text-sm text-ink-muted">
                    {formatDate(p.date)}
                    {p.draft && <span className="ml-2 rounded bg-clay-tint px-1.5 py-0.5 text-[11px] text-clay-deep">Draft</span>}
                  </span>
                  <span className="flex flex-col gap-2">
                    <span className="font-serif text-2xl text-ink transition-colors group-hover:text-clay-strong">{p.title}</span>
                    <span className="text-[15px] leading-relaxed text-ink-muted">{p.summary}</span>
                    <span className="text-xs text-ink-muted">{p.minutes} min read{p.tags.length ? ` · ${p.tags.join(", ")}` : ""}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
