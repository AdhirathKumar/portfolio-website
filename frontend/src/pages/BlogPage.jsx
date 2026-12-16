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

      <header className="page-container pb-16 pt-16 md:pb-20 md:pt-24">
        <h1 className="heading-lg max-w-3xl">Notes from the build</h1>
        <p className="mt-6 max-w-2xl text-lede text-ink-muted">
          How the things on this site actually work, written up from the code.
        </p>
      </header>

      <section aria-label="Posts" className="page-container pb-24">
        {posts.length === 0 ? (
          <p className="border-t border-line pt-8 text-ink-muted">Nothing published yet.</p>
        ) : (
          <ul className="border-t border-line">
            {posts.map((p) => (
              <li key={p.slug} className="border-b border-line">
                <Link
                  to={`/blog/${p.slug}`}
                  className="group grid gap-3 py-8 md:grid-cols-[11rem_minmax(0,1fr)] md:gap-10"
                >
                  <span className="flex items-center gap-2 md:items-start md:pt-1.5">
                    <time dateTime={p.date} className="data">{formatDate(p.date)}</time>
                    {p.draft && (
                      <span className="rounded bg-signal-tint px-1.5 text-xs leading-5 text-signal-deep">Draft</span>
                    )}
                  </span>
                  <span className="flex max-w-prose flex-col gap-2">
                    <span className="text-[1.375rem] font-semibold leading-snug text-ink transition-colors [font-stretch:108%] group-hover:text-signal-strong">
                      {p.title}
                    </span>
                    <span className="text-ink-muted">{p.summary}</span>
                    <span className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-muted">
                      <span>{p.minutes} min read</span>
                      {p.tags.length > 0 && <span>{p.tags.join(", ")}</span>}
                    </span>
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
