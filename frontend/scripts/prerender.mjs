// Runs after `vite build`. Writes a complete HTML file for every page, so search engines and link
// previews get that page's own title, description, canonical address and text without running
// JavaScript. Also writes 404.html (served with a real 404 status) and sitemap.xml.
//
// In the browser, src/main.jsx renders the app beside this HTML and swaps it in once it's ready.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const SITE = "https://akdasgupta.in";
const root = path.resolve(import.meta.dirname, "..");
const dist = path.resolve(root, process.env.PRERENDER_DIST ?? "dist");
const { render, posts } = await import(pathToFileURL(path.join(root, "node_modules/.prerender/entry-server.js")));

const template = fs.readFileSync(path.join(dist, "index.html"), "utf8");
const DEFAULTS = /<!-- page-meta:start[\s\S]*?page-meta:end -->/;
const SLOT = '<div id="prerender"></div>';
if (!DEFAULTS.test(template) || !template.includes(SLOT)) throw new Error("index.html is missing its prerender markers");

// React puts a page's <title>, <meta> and <link> tags in with its HTML; they belong in <head>.
// Drawings are matched first and left alone, because an <svg> has its own <title>.
const HEAD_TAGS = /<svg\b[\s\S]*?<\/svg>|<title[^>]*>[\s\S]*?<\/title>|<(?:meta|link)\b[^>]*>|<script type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/g;

function buildPage(html) {
  const tags = [];
  const body = html.replace(HEAD_TAGS, (tag) => {
    if (tag.startsWith("<svg")) return tag;
    if (!/rel="(?:icon|apple-touch-icon)"/.test(tag)) tags.push(tag); // index.html already has the icons
    return "";
  });
  const head = tags.map((tag) => tag.replace(/^<(\w+)/, "<$1 data-prerender")).join("\n    ");
  // Function replacements, because "$" in the text would otherwise be special
  return template.replace(DEFAULTS, () => head).replace(SLOT, () => `<div id="prerender">${body}</div>`);
}

const pages = [
  "/",
  "/projects",
  "/projects/ai-interviewer",
  "/about",
  "/contact",
  ...(posts.length ? ["/blog"] : []),
  ...posts.map((p) => `/blog/${p.slug}`),
];

for (const page of pages) {
  const html = buildPage(await render(page));
  if (!html.includes(`rel="canonical" href="${SITE}${page}"`)) throw new Error(`${page} has the wrong canonical address`);
  const file = path.join(dist, page, "index.html");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}
fs.writeFileSync(path.join(dist, "404.html"), buildPage(await render("/404")));

const lastChanged = Object.fromEntries(posts.map((p) => [`/blog/${p.slug}`, p.updated || p.date]));
const urls = pages.map((page) => {
  const date = lastChanged[page];
  return `  <url>\n    <loc>${SITE}${page}</loc>\n${date ? `    <lastmod>${date}</lastmod>\n` : ""}  </url>`;
});
fs.writeFileSync(
  path.join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`,
);
console.log(`Prerendered ${pages.length} pages, 404.html and sitemap.xml`);
