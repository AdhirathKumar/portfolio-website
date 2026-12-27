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

// A numbered reading path: compact rows, so two paths fit side by side
function SeriesPath({ path }) {
  const minutes = path.posts.reduce((total, p) => total + p.minutes, 0);
  return (
    <div>
      <h3 className="text-xl font-semibold [font-stretch:112%]">{path.title}</h3>
      <p className="mb-6 mt-2 max-w-prose text-ink-muted lg:min-h-[4.8em]">
        {path.summary} {path.posts.length} parts, about {minutes} minutes of reading.
      </p>
      <ol className="border-t border-line">
        {path.posts.map((p) => (
          <li key={p.slug} className="border-b border-line">
            <Link to={`/blog/${p.slug}`} className="group flex items-baseline gap-4 py-4">
              <span className="data w-5 shrink-0">{p.part}</span>
              <span className="min-w-0 flex-1 font-semibold leading-snug text-ink transition-colors group-hover:text-signal-strong">
                {p.title}
                {p.draft && (
                  <span className="ml-2 rounded bg-signal-tint px-1.5 text-xs font-normal leading-5 text-signal-deep">Draft</span>
                )}
              </span>
              <span className="data shrink-0">{p.minutes} min</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function BlogPage() {
  return (
    <>
      <PageMeta
        title="Learn generative AI and backend development"
        description="Notes from building LLM systems and backends: step-by-step paths into generative AI and backend development, plus caching, real-time voice AI and stateless chat."
        path="/blog"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Blog",
          "@id": "https://akdasgupta.in/blog#blog",
          name: "Notes from the build",
          url: "https://akdasgupta.in/blog",
          author: { "@id": "https://akdasgupta.in/#person" },
          blogPost: posts.map((p) => ({ "@type": "BlogPosting", headline: p.title, url: `https://akdasgupta.in/blog/${p.slug}` })),
        }}
      />

      <header className="page-container pb-16 pt-16 md:pb-20 md:pt-24">
        <h1 className="heading-lg max-w-3xl">Notes from the build</h1>
        <p className="mt-6 max-w-2xl text-lede text-ink-muted">
          How AI apps and backends work, explained from the start, and how I built mine.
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

          {section.series.length > 0 && (
            <div className="mt-10 grid gap-x-12 gap-y-14 lg:grid-cols-2">
              {section.series.map((s) => (
                <SeriesPath key={s.key} path={s} />
              ))}
            </div>
          )}

          {section.posts.length > 0 && (
            <div className={section.series.length > 0 ? "mt-16" : "mt-10"}>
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
