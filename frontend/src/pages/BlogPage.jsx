import { Link } from "react-router-dom";
import PageMeta from "../components/PageMeta";
import { categories, getSeriesPosts, getStandalonePosts, posts, series } from "../lib/posts";

const sections = categories
  .map((category) => ({
    ...category,
    series: Object.entries(series)
      .map(([key, info]) => ({ key, ...info, posts: getSeriesPosts(key).filter((p) => p.category === category.key) }))
      .filter((s) => s.posts.length > 0),
    posts: getStandalonePosts(category.key),
  }))
  .filter((section) => section.series.length + section.posts.length > 0);

function PostRow({ post: p, label }) {
  return (
    <li className="border-b border-line">
      <Link to={`/blog/${p.slug}`} className="group grid gap-3 py-8 md:grid-cols-[11rem_minmax(0,1fr)] md:gap-10">
        <span className="flex items-center gap-2 md:items-start md:pt-1.5">
          <span className="data">{label}</span>
          {p.draft && <span className="rounded bg-signal-tint px-1.5 text-xs leading-5 text-signal-deep">Draft</span>}
        </span>
        <span className="flex max-w-prose flex-col gap-2">
          <span className="text-[1.375rem] font-semibold leading-snug text-ink transition-colors [font-stretch:108%] group-hover:text-signal-strong">
            {p.title}
          </span>
          <span className="text-ink-muted">{p.summary}</span>
          {p.tags.length > 0 && <span className="mt-1 text-sm text-ink-muted">{p.tags.join(", ")}</span>}
        </span>
      </Link>
    </li>
  );
}

export default function BlogPage() {
  return (
    <>
      <PageMeta
        title="Writing"
        description="Notes from building LLM systems and backends: AI agents for beginners, caching, real-time voice AI and stateless chat."
        path="/blog"
      />

      <header className="page-container pb-16 pt-16 md:pb-20 md:pt-24">
        <h1 className="heading-lg max-w-3xl">Notes from the build</h1>
        <p className="mt-6 max-w-2xl text-lede text-ink-muted">
          How LLM apps work, explained from the start, and how I built mine.
        </p>
      </header>

      {posts.length === 0 && (
        <div className="page-container pb-24">
          <p className="border-t border-line pt-8 text-ink-muted">Nothing published yet.</p>
        </div>
      )}

      {sections.map((section) => (
        <section key={section.key} aria-labelledby={`posts-${section.key}`} className="page-container pb-24">
          <h2 id={`posts-${section.key}`} className="heading">
            {section.title}
          </h2>
          <p className="mt-3 max-w-prose text-ink-muted">{section.summary}</p>

          {section.series.map((s) => (
            <div key={s.key} className="mt-10">
              <h3 className="text-xl font-semibold [font-stretch:112%]">{s.title}</h3>
              <p className="mb-6 mt-2 max-w-prose text-ink-muted">{s.summary}</p>
              <ol className="border-t border-line">
                {s.posts.map((p) => (
                  <PostRow key={p.slug} post={p} label={`Part ${p.part} · ${p.minutes} min`} />
                ))}
              </ol>
            </div>
          ))}

          {section.posts.length > 0 && (
            <div className="mt-10">
              {section.series.length > 0 && (
                <h3 className="mb-6 text-xl font-semibold [font-stretch:112%]">More to read</h3>
              )}
              <ul className="border-t border-line">
                {section.posts.map((p) => (
                  <PostRow key={p.slug} post={p} label={`${p.minutes} min read`} />
                ))}
              </ul>
            </div>
          )}
        </section>
      ))}
    </>
  );
}
