import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const origin = 'https://guatemalachildrensproject.org'

// Writes sitemap.xml at build time from the page list. Articles are managed in the Studio and found through the links on /news
function sitemap() {
  return {
    name: 'gcp-sitemap',
    apply: 'build',
    async generateBundle() {
      const { publicPages } = await import('./src/publicPages.js')
      const paths = publicPages.map((p) => p.href)
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
          + paths.map((p) => `  <url><loc>${origin}${p === '/' ? '/' : p}</loc></url>`).join('\n')
          + '\n</urlset>\n',
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), sitemap()],
})
