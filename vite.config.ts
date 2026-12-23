import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Social previews need absolute URLs. With VITE_SITE_URL set (on the
 * hosting provider), %SITE_URL% in index.html becomes that URL; locally it
 * becomes empty, leaving relative paths, and the canonical link is dropped.
 */
function siteUrl(): Plugin {
  const url = (process.env.VITE_SITE_URL ?? '').replace(/\/?$/, process.env.VITE_SITE_URL ? '/' : '')
  return {
    name: 'site-url',
    transformIndexHtml(html) {
      let out = html.replaceAll('%SITE_URL%', url)
      if (!url) out = out.replace(/\s*<link rel="canonical"[^>]*>/, '')
      return out
    },
  }
}

// Relative base works on any static host, at the root or in a subfolder.
// Routing is hash-based (/#resume), so no SPA fallback is needed.
export default defineConfig({
  base: './',
  plugins: [react(), siteUrl()],
  build: {
    // The 3D chunk (three + R3F + scene) is ~1 MB but lazy-loaded after the
    // panels render. A manual vendor split was tried and pulled React into it,
    // delaying the panels, so the default split stays.
    chunkSizeWarningLimit: 1100,
  },
})
