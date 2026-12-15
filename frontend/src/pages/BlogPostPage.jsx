import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import PageMeta from "../components/PageMeta";
import NotFoundPage from "./NotFoundPage";
import { getPost, loadPostBody, formatDate } from "../lib/posts";

// Long-form typography for posts, in the site's palette
const components = {
  h2: ({ children }) => <h2 className="mt-12 font-serif text-3xl text-ink">{children}</h2>,
  h3: ({ children }) => <h3 className="mt-8 font-serif text-2xl text-ink">{children}</h3>,
  p: ({ children }) => <p className="mt-5 text-[17px] leading-[1.75] text-ink-soft">{children}</p>,
  a: ({ href, children }) => {
    const external = /^https?:|^mailto:/.test(href ?? "");
    return external
      ? <a href={href} target="_blank" rel="noopener noreferrer" className="link">{children}</a>
      : <Link to={href} className="link">{children}</Link>;
  },
  ul: ({ children }) => <ul className="mt-5 list-disc space-y-2 pl-6 text-[17px] leading-[1.7] text-ink-soft marker:text-clay">{children}</ul>,
  ol: ({ children }) => <ol className="mt-5 list-decimal space-y-2 pl-6 text-[17px] leading-[1.7] text-ink-soft marker:text-ink-muted">{children}</ol>,
  blockquote: ({ children }) => <blockquote className="mt-6 border-l-2 border-clay pl-5 font-serif text-xl italic text-ink-soft">{children}</blockquote>,
  strong: ({ children }) => <strong className="font-semibold text-ink">{children}</strong>,
  pre: ({ children }) => (
    <pre className="mt-6 overflow-x-auto rounded-xl bg-night p-5 font-mono text-[13px] leading-relaxed text-night-text [font-variant-ligatures:none] [&_code]:!bg-transparent [&_code]:!p-0 [&_code]:!text-[1em] [&_code]:!text-night-text">
      {children}
    </pre>
  ),
  // Inline code; code blocks reset these styles from their <pre> above
  code: ({ className, children }) => (
    <code className={`rounded bg-cream px-1.5 py-0.5 font-mono text-[0.88em] text-ink [font-variant-ligatures:none] ${className ?? ""}`}>{children}</code>
  ),
  table: ({ children }) => <div className="mt-6 overflow-x-auto"><table className="w-full border-collapse text-[15px]">{children}</table></div>,
  th: ({ children }) => <th className="border-b border-line-strong px-3 py-2 text-left font-medium text-ink">{children}</th>,
  td: ({ children }) => <td className="border-b border-line px-3 py-2 text-ink-soft">{children}</td>,
  hr: () => <hr className="my-12 border-line" />,
};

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
  const text = body?.slug === post.slug ? body.text : null;

  return (
    <>
      <PageMeta
        title={post.title}
        description={post.summary}
        path={`/blog/${post.slug}`}
        type="article"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.summary,
          datePublished: post.date,
          ...(post.updated && { dateModified: post.updated }),
          author: { "@id": "https://akdasgupta.in/#person" },
          mainEntityOfPage: `https://akdasgupta.in/blog/${post.slug}`,
        }}
      />

      <article className="page-container flex flex-col pb-24 pt-16 md:pt-24">
        <div className="mx-auto w-full max-w-prose">
          <Link to="/blog" className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-ink">
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            All writing
          </Link>
          {post.draft && (
            <p className="mt-6 rounded-xl border border-clay/40 bg-clay-tint px-4 py-3 text-sm text-clay-deep">
              Draft: visible in development only. Remove <code className="font-mono">draft: true</code> to publish.
            </p>
          )}
          <h1 className="mt-6 font-serif text-title-lg text-ink">{post.title}</h1>
          <p className="mt-4 font-mono text-sm text-ink-muted">
            {formatDate(post.date)}
            {post.updated && ` · updated ${formatDate(post.updated)}`} · {post.minutes} min read
          </p>
          <div className="mt-4 min-h-[50vh]">
            {text !== null && <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>{text}</ReactMarkdown>}
          </div>
        </div>
      </article>
    </>
  );
}
