import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import PageMeta from "../components/PageMeta";
import NotFoundPage from "./NotFoundPage";
import { getLoadedPostBody, getPost, getSeriesPosts, loadPostBody, series } from "../lib/posts";

// The fence language of a code block ("python"), read from its <code> child
const codeLanguage = (node) => {
  const cls = node?.children?.[0]?.properties?.className;
  const lang = Array.isArray(cls) && cls.map(String).find((c) => c.startsWith("language-"));
  return lang ? lang.slice("language-".length) : null;
};

// Long-form typography for posts: a 65ch column, 1.7 line height, code on night surfaces
const components = {
  h2: ({ children }) => (
    <h2 className="mt-14 text-[1.5rem] font-semibold leading-tight tracking-[-0.015em] text-ink [font-stretch:112%] sm:text-[1.75rem]">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-10 text-[1.25rem] font-semibold leading-snug text-ink [font-stretch:106%]">{children}</h3>
  ),
  h4: ({ children }) => <h4 className="mt-8 font-semibold text-ink">{children}</h4>,
  p: ({ children }) => <p className="mt-5 text-[1.0625rem] leading-[1.7] text-ink-soft sm:text-[1.125rem]">{children}</p>,
  a: ({ href, children }) => {
    const external = /^https?:|^mailto:/.test(href ?? "");
    return external
      ? <a href={href} target="_blank" rel="noopener noreferrer" className="link">{children}</a>
      : <Link to={href} className="link">{children}</Link>;
  },
  ul: ({ children }) => (
    <ul className="mt-5 list-disc space-y-2 pl-6 text-[1.0625rem] leading-[1.7] text-ink-soft marker:text-ink-faint sm:text-[1.125rem] [&_p]:mt-2">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="mt-5 list-decimal space-y-2 pl-6 text-[1.0625rem] leading-[1.7] text-ink-soft marker:tabular-nums marker:text-ink-muted sm:text-[1.125rem] [&_p]:mt-2">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="pl-1">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="mt-7 border-l-2 border-line-strong pl-5 [&>p:first-child]:mt-0 [&_p]:text-ink-muted">
      {children}
    </blockquote>
  ),
  strong: ({ children }) => <strong className="font-semibold text-ink">{children}</strong>,
  pre: ({ node, children }) => {
    const lang = codeLanguage(node);
    return (
      <div className="mt-7 overflow-hidden rounded-md bg-night">
        {lang && (
          <div className="border-b border-night-line px-5 py-2 font-mono text-[11px] leading-4 text-night-muted">{lang}</div>
        )}
        <pre
          tabIndex={0}
          className="overflow-x-auto p-5 font-mono text-[13px] leading-[1.7] text-night-text [font-variant-ligatures:none] focus-visible:ring-offset-night [&_code]:!bg-transparent [&_code]:!p-0 [&_code]:!text-[1em] [&_code]:!text-night-text"
        >
          {children}
        </pre>
      </div>
    );
  },
  // Inline code; code blocks reset these styles from their <pre> above
  code: ({ className, children }) => (
    <code className={`rounded bg-well px-1.5 py-0.5 font-mono text-[0.84em] text-ink [font-variant-ligatures:none] ${className ?? ""}`}>{children}</code>
  ),
  table: ({ children }) => (
    <div className="mt-7 overflow-x-auto">
      <table className="w-full border-collapse text-[15px] tabular-nums">{children}</table>
    </div>
  ),
  th: ({ children }) => <th className="border-b border-line-strong py-2 pr-4 text-left font-semibold text-ink">{children}</th>,
  td: ({ children }) => <td className="border-b border-line py-2 pr-4 align-top text-ink-soft">{children}</td>,
  hr: () => <hr className="my-12 border-line" />,
};

function SeriesLink({ post, label, className = "" }) {
  return (
    <Link to={`/blog/${post.slug}`} className={`card card-hover group flex flex-col gap-1 px-5 py-4 ${className}`}>
      <span className="text-sm text-ink-muted">{label}</span>
      <span className="font-semibold leading-snug text-ink transition-colors group-hover:text-signal-strong">{post.title}</span>
    </Link>
  );
}

export default function BlogPostPage() {
  const { slug } = useParams();
  const post = getPost(slug);
  // { slug, text } once this post's Markdown chunk has loaded
  const [body, setBody] = useState(null);

  useEffect(() => {
    if (!post) return undefined;
    let cancelled = false;
    loadPostBody(post.slug).then((text) => {
      if (!cancelled) setBody({ slug: post.slug, text });
    });
    return () => { cancelled = true; };
  }, [post]);

  if (!post) return <NotFoundPage />;
  const parts = getSeriesPosts(post.series);
  const place = parts.indexOf(post);
  const previous = parts[place - 1];
  const next = place >= 0 ? parts[place + 1] : undefined;
  const text = body?.slug === post.slug ? body.text : getLoadedPostBody(post.slug);
  const url = `https://akdasgupta.in/blog/${post.slug}`;

  return (
    <>
      <PageMeta
        title={post.seoTitle || post.title}
        description={post.summary}
        path={`/blog/${post.slug}`}
        type="article"
        jsonLd={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BlogPosting",
              "@id": `${url}#post`,
              headline: post.title,
              description: post.summary,
              image: "https://akdasgupta.in/og-image.png",
              keywords: post.tags.join(", "),
              inLanguage: "en",
              datePublished: post.date,
              dateModified: post.updated || post.date,
              author: { "@type": "Person", "@id": "https://akdasgupta.in/#person", name: "Adhirath Kumar Dasgupta", url: "https://akdasgupta.in/about" },
              mainEntityOfPage: url,
              ...(place >= 0 && {
                position: post.part,
                isPartOf: { "@type": "CreativeWorkSeries", name: series[post.series].title, url: "https://akdasgupta.in/blog" },
              }),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Writing", item: "https://akdasgupta.in/blog" },
                { "@type": "ListItem", position: 2, name: post.title, item: url },
              ],
            },
          ],
        }}
      />

      <article className="page-container pb-24 pt-16 md:pt-24">
        <div className="mx-auto w-full max-w-prose">
          <Link to="/blog" className="text-sm text-ink-muted transition-colors hover:text-ink">
            All writing
          </Link>
          {post.draft && (
            <p className="mt-6 rounded-md border border-signal/40 bg-signal-tint px-4 py-3 text-sm text-signal-deep">
              Draft: visible in development only. Remove <code className="font-mono">draft: true</code> to publish.
            </p>
          )}
          <header className="mt-8 border-b border-line pb-8">
            {place >= 0 && (
              <p className="mb-4 text-sm text-ink-muted">
                {series[post.series].title}: part {post.part} of {parts.length}
              </p>
            )}
            <h1 className="heading-lg">{post.title}</h1>
            <p className="mt-5 text-sm text-ink-muted">{post.minutes} min read</p>
          </header>
          <div className="mt-4 min-h-[50vh]" aria-busy={text === null}>
            {text !== null && <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>{text}</ReactMarkdown>}
          </div>
          {text !== null && (previous || next) && (
            <nav aria-label="Series" className="mt-16 grid gap-4 border-t border-line pt-8 sm:grid-cols-2">
              {previous && <SeriesLink post={previous} label="Previous" />}
              {next && <SeriesLink post={next} label="Next" className="sm:col-start-2 sm:text-right" />}
            </nav>
          )}
        </div>
      </article>
    </>
  );
}
