import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const BLOG_DIR = path.resolve(import.meta.dirname, 'src/content/blog')
const BLOG_INDEX = 'virtual:blog-index'
const RESOLVED_BLOG_INDEX = '\0' + BLOG_INDEX

// Reads the frontmatter of every post in src/content/blog at build time and exposes it as
// `virtual:blog-index`: the post list (titles, dates, summaries) plus a loader per post, so
// each post's text is its own chunk. Production builds leave drafts out completely: no
// title, no text, no chunk.
function blogIndex() {
  let includeDrafts = true
  const parse = (file) => {
    const raw = fs.readFileSync(path.join(BLOG_DIR, file), 'utf8')
    const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
    const meta = {}
    for (const line of (match?.[1] ?? '').split(/\r?\n/)) {
      const i = line.indexOf(':')
      if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim()
    }
    const body = match ? raw.slice(match[0].length) : raw
    return {
      slug: file.replace(/\.md$/, ''),
      title: meta.title ?? file,
      seoTitle: meta.seoTitle ?? '',
      date: meta.date ?? '',
      updated: meta.updated ?? '',
      summary: meta.summary ?? '',
      tags: meta.tags ? meta.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
      category: meta.category ?? 'project',
      series: meta.series ?? '',
      part: Number(meta.part) || 0,
      draft: meta.draft === 'true',
      minutes: Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 220)),
    }
  }

  return {
    name: 'blog-index',
    configResolved(config) {
      includeDrafts = config.command === 'serve'
    },
    resolveId: (id) => (id === BLOG_INDEX ? RESOLVED_BLOG_INDEX : null),
    load(id) {
      if (id !== RESOLVED_BLOG_INDEX) return null
      const files = fs.existsSync(BLOG_DIR) ? fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith('.md')) : []
      files.forEach((f) => this.addWatchFile(path.join(BLOG_DIR, f)))
      const posts = files.map(parse).filter((p) => includeDrafts || !p.draft)
      // One dynamic import per post, so each post's text becomes its own chunk
      const loaders = posts.map((p) => {
        const file = path.join(BLOG_DIR, `${p.slug}.md`).split(path.sep).join('/') + '?raw'
        return `${JSON.stringify(p.slug)}: () => import(${JSON.stringify(file)}).then((m) => m.default)`
      })
      return [
        `export const posts = ${JSON.stringify(posts)};`,
        `export const loaders = { ${loaders.join(', ')} };`,
      ].join('\n')
    },
    // In dev, adding, editing or removing a post refreshes the index
    configureServer(server) {
      const refresh = (file) => {
        if (!file.startsWith(BLOG_DIR)) return
        const mod = server.moduleGraph.getModuleById(RESOLVED_BLOG_INDEX)
        if (mod) server.reloadModule(mod)
      }
      server.watcher.add(BLOG_DIR)
      server.watcher.on('add', refresh)
      server.watcher.on('change', refresh)
      server.watcher.on('unlink', refresh)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), blogIndex()],
})
