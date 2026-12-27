/*
 * Blog posts are Markdown files in src/content/blog, with a small frontmatter block:
 *
 *   ---
 *   title: Bridging Gemini Live over WebSockets
 *   date: 2026-09-30
 *   updated: 2026-10-03   (optional: when the post was last revised)
 *   summary: One sentence for the list and the link preview.
 *   seoTitle: ...        (optional: a title for search results, when people search in other words)
 *   tags: Gemini, WebSockets, FastAPI
 *   category: general    (general or project; which half of the Writing page it's in)
 *   series: genai        (optional: a key of `series` below)
 *   part: 1              (the post's place in that series)
 *   draft: true
 *   ---
 *
 * Dates order the list and go into the structured data; the pages deliberately don't show them.
 *
 * The file name is the URL slug. Drafts show in `npm run dev` but are left out of production
 * builds, so a post only goes live once `draft: true` is removed. The
 * build adds published posts to sitemap.xml (scripts/prerender.mjs).
 *
 * The index (titles, dates, summaries) and a loader per post come from the blog-index plugin
 * in vite.config.js, which leaves drafts out of production builds. Each post's text is a
 * separate chunk, loaded when the post is opened.
 */
import { posts as index, loaders } from "virtual:blog-index";

export const posts = [...index].sort((a, b) => b.date.localeCompare(a.date));

// The two halves of the Writing page
export const categories = [
  { key: "general", title: "General topics", summary: "Two paths that start from zero and get harder as you go, plus posts on single topics." },
  { key: "project", title: "From my projects", summary: "How specific parts of my own projects are built, and why." },
];

// Posts meant to be read in order. They're listed by part, above the other posts in their category.
export const series = {
  genai: {
    title: "Generative AI, from scratch",
    summary: "From how a language model works to building, testing and paying for an AI agent. You need a little Python.",
  },
  backend: {
    title: "Backend, from scratch",
    summary: "Build one small API, then give it a database, logins, tests and a safe way to go live. You need a little Python.",
  },
};

export const getSeriesPosts = (key) =>
  posts.filter((p) => key in series && p.series === key).sort((a, b) => a.part - b.part);

export const getStandalonePosts = (category) =>
  posts.filter((p) => p.category === category && !(p.series in series));

export const hasPublishedPosts = posts.length > 0;

export const getPost = (slug) => posts.find((p) => p.slug === slug);

// The post's Markdown without its frontmatter
const bodies = {};

export const loadPostBody = async (slug) => {
  const load = loaders[slug];
  if (!load) return null;
  const raw = await load();
  bodies[slug] = raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
  return bodies[slug];
};

// The same text if it's already loaded, for the first render
export const getLoadedPostBody = (slug) => bodies[slug] ?? null;
