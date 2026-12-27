# Frontend

The Vite + React 19 client for [akdasgupta.in](https://akdasgupta.in). The [root README](../README.md) covers the full project.

## Where things live

* **Content:** `src/data/site.js` holds the profile links, projects, homepage highlights, focus areas and skill groups. Most text edits start here.
* **Design tokens:** `palette.js` defines the colours for the light and dark themes, and `tailwind.config.js` the type scale and shadows. `src/index.css` defines the shared component classes (`.btn-primary`, `.btn-secondary`, `.btn-accent`, `.card`, `.field`, `.eyebrow`, `.link`, `.page-container`).
* **Accent colour rule:** `clay` is for decoration only (dots, fills, glows). Use `clay-strong` for accent text and buttons so contrast stays at WCAG AA or better.
* **SEO:** each page sets its title, description, canonical URL, share image and optional JSON-LD through `<PageMeta />`. The base schema is in `index.html`. After the build, `scripts/prerender.mjs` writes a full HTML file for every page, plus `404.html` and `sitemap.xml`. When you add a page, add it to the list in that script.
* **Link-preview image:** `public/og-image.png` (1200×630) is rendered from `og/og-image.html` with headless Chrome; the command is in that file.
* **Writing:** posts are Markdown files in `src/content/blog/`, with frontmatter (`title`, `date`, an optional `updated`, `summary`, `tags`, `category`, an optional `series` and `part`, `draft`). When revising a published post, set `updated`, which the sitemap picks up. An optional `seoTitle` gives search results a different title from the page. A `draft: true` post shows in `npm run dev` with a banner but is left out of production builds, and the "Writing" nav link only appears once something is published. The `blog-index` plugin in `vite.config.js` reads the frontmatter at build time, and each post's text is its own chunk.
* **Case study:** `src/pages/CaseStudyInterviewerPage.jsx`, with the architecture diagram in `src/components/InterviewerDiagram.jsx`. Its `results` list stays hidden until it has real numbers in it.
* **Code splitting:** every page except Home is lazy-loaded, and the chat window (with `react-markdown`) loads on first open, or when its button is hovered or focused.
* **Placeholder page:** `WorkInProgress` is a drop-in "coming soon" page for any route that's still being built.
* **Under construction:** while `SITE_UNDER_CONSTRUCTION` in `src/App.jsx` is `true`, every route shows `UnderConstructionPage` instead of the site.
