/*
 * Blog posts are Markdown files in src/content/blog, with a small frontmatter block:
 *
 *   ---
 *   title: Bridging Gemini Live over WebSockets
 *   date: 2026-09-30
 *   updated: 2026-10-03   (optional: when the post was last revised)
 *   summary: One sentence for the list and the link preview.
 *   tags: Gemini, WebSockets, FastAPI
 *   draft: true
 *   ---
 *
 * The file name is the URL slug. Drafts show in `npm run dev` but are left out of production
 * builds, so a post only goes live once `draft: true` is removed. When publishing, also add
 * its URL to public/sitemap.xml.
 *
 * The index (titles, dates, summaries) and a loader per post come from the blog-index plugin
 * in vite.config.js, which leaves drafts out of production builds. Each post's text is a
 * separate chunk, loaded when the post is opened.
 */
import { posts as index, loaders } from "virtual:blog-index";

export const posts = [...index].sort((a, b) => b.date.localeCompare(a.date));

export const hasPublishedPosts = posts.length > 0;

export const getPost = (slug) => posts.find((p) => p.slug === slug);

// The post's Markdown without its frontmatter
export const loadPostBody = async (slug) => {
  const load = loaders[slug];
  if (!load) return null;
  const raw = await load();
  return raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
};

export const formatDate = (iso) =>
  iso ? new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "";
