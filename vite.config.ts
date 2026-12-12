import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'node:path'

/** robots.txt and sitemap.xml, written from the site address in .env (VITE_SITE_URL). */
function seoFiles(site: string): Plugin {
  return {
    name: 'seo-files',
    apply: 'build',
    generateBundle() {
      const today = new Date().toISOString().slice(0, 10)
      const page = (path: string) =>
        `  <url>\n    <loc>${site}${path}</loc>\n    <lastmod>${today}</lastmod>\n` +
        `    <xhtml:link rel="alternate" hreflang="fr" href="${site}/" />\n` +
        `    <xhtml:link rel="alternate" hreflang="en" href="${site}/en/" />\n  </url>`
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n` })
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source:
          '<?xml version="1.0" encoding="UTF-8"?>\n' +
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
          `${page('/')}\n${page('/en/')}\n</urlset>\n`,
      })
    },
  }
}

// Two static entry points: French at the root, English under /en/.
// base './' keeps every asset path relative so the build runs from any folder or host.
export default defineConfig(({ mode }) => {
  const site = loadEnv(mode, import.meta.dirname, 'VITE_').VITE_SITE_URL.replace(/\/$/, '')
  return {
    base: './',
    plugins: [react(), tailwindcss(), seoFiles(site)],
    // '@/…' points at src/, the convention shadcn components are written against
    resolve: { alias: { '@': resolve(import.meta.dirname, 'src') } },
    build: {
      target: 'es2022',
      // the 3D chunk (three.js) is large but only loaded as the first object comes near
      chunkSizeWarningLimit: 1100,
      rollupOptions: {
        input: {
          fr: resolve(import.meta.dirname, 'index.html'),
          en: resolve(import.meta.dirname, 'en/index.html'),
        },
      },
    },
  }
})
