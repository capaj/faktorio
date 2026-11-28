import { createServer, defineConfig, Plugin } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import react from '@vitejs/plugin-react-swc'
import { NodeHtmlMarkdown } from 'node-html-markdown'
import { createHash } from 'node:crypto'
import path from 'path'
import fs from 'fs'

function agentSkillsIndex(): Plugin {
  return {
    name: 'agent-skills-index',
    apply: 'build',
    generateBundle() {
      const name = 'faktorio-api'
      const url = `/.well-known/agent-skills/${name}/SKILL.md`
      const file = path.join(import.meta.dirname, 'public', url)
      this.addWatchFile(file)
      const skill = fs.readFileSync(file)
      const description = skill.toString('utf8').match(/^description: (.+)$/m)?.[1]
      if (!description) this.error(`Missing description in ${url}`)

      const index = {
        $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json',
        skills: [
          {
            name,
            type: 'skill-md',
            description,
            url,
            digest: `sha256:${createHash('sha256').update(skill).digest('hex')}`
          }
        ]
      }
      this.emitFile({
        type: 'asset',
        fileName: '.well-known/agent-skills/index.json',
        source: `${JSON.stringify(index, null, 2)}\n`
      })
    }
  }
}

// Renders the signed-out landing page into index.html, so the first paint does not wait
// for the JavaScript bundle (FCP/LCP) and crawlers get real content. index.html is also the
// SPA fallback for every other route; an inline script in index.html drops the markup there.
function prerenderLandingPage(): Plugin {
  return {
    name: 'prerender-landing-page',
    apply: 'build',
    enforce: 'post',
    async generateBundle(_options, bundle) {
      const page = bundle['index.html']
      if (!page || page.type !== 'asset') return

      const server = await createServer({
        configFile: false,
        root: __dirname,
        mode: 'production',
        logLevel: 'error',
        resolve: { alias: { '@': path.resolve(__dirname, './src') } },
        server: { middlewareMode: true, hmr: false, ws: false },
        appType: 'custom'
      })
      try {
        const { render } = await server.ssrLoadModule(
          '/src/entry-prerender.tsx'
        )
        const html = String(page.source)
        if (!html.includes('<div id="root"></div>')) {
          throw new Error(
            'prerender: <div id="root"></div> not found in index.html'
          )
        }
        const preloads = [
          ...html.matchAll(
            /<link rel="modulepreload" crossorigin href="([^"]+)">/g
          )
        ].map((match) => match[1])
        const landing = render('/')
        this.emitFile({
          type: 'asset',
          fileName: 'index.md',
          source: `${NodeHtmlMarkdown.translate(landing, { ignore: ['svg'] })}\n`
        })

        page.source = html
          .replace(
            '<div id="root"></div>',
            `<div id="root">${landing}</div>`
          )
          // Load the app only after the prerendered page has painted its main content (LCP),
          // so the bundle never competes with it; links and content work without it. Without
          // prerendered content (other routes, signed-in visitors) it loads immediately. The
          // modulepreload links move into the loader so they follow the same timing.
          // Browsers with WebMCP start immediately so tool discovery can run on load.
          .replace(
            /\s*<link rel="modulepreload" crossorigin href="[^"]+">/g,
            ''
          )
          .replace(
            /<script type="module" crossorigin src="(\/assets\/[^"]+\.js)"><\/script>/,
            (_tag, src: string) => `<script type="module">
      const preloads = ${JSON.stringify(preloads)}
      const start = () => {
        for (const href of preloads) {
          const link = document.createElement('link')
          link.rel = 'modulepreload'
          link.crossOrigin = ''
          link.href = href
          document.head.append(link)
        }
        import('${src}')
      }
      const modelContext = document.modelContext ?? navigator.modelContext
      if (typeof modelContext?.registerTool === 'function') {
        start()
      } else if (document.getElementById('root').childElementCount && 'PerformanceObserver' in window) {
        let started = false
        const once = () => started || ((started = true), start())
        new PerformanceObserver(once).observe({ type: 'largest-contentful-paint', buffered: true })
        setTimeout(once, 3000)
      } else {
        start()
      }
    </script>`
          )
          // Inline the stylesheet: one render-blocking request less before the first paint
          .replace(
            /<link rel="stylesheet"[^>]*href="\/(assets\/[^"]+\.css)"[^>]*>/,
            (tag, file: string) => {
              const css = bundle[file]
              return css?.type === 'asset'
                ? `<style>${css.source}</style>`
                : tag
            }
          )
      } finally {
        await server.close()
      }
    }
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  clearScreen: false,
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      srcDir: 'public',
      filename: 'sw.js',
      strategies: 'injectManifest',
      injectManifest: {
        maximumFileSizeToCacheInBytes: 3000000
      },
      manifest: {
        name: 'Faktorio',
        short_name: 'Faktorio',
        theme_color: '#ffffff',
        background_color: '#ffffff',
        display: 'standalone',
        // Generated by scripts/generate-social-images.mts
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: '/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      }
    }),
    {
      name: 'app-bootstrap',
      apply: 'build',
      transformIndexHtml: {
        order: 'pre',
        // Right after <meta charset>: the charset must come first in <head>, and the
        // bootstrap still runs before any application bundle
        handler: (html) =>
          html.replace(
            '<meta charset="UTF-8" />',
            `<meta charset="UTF-8" />\n    <script id="faktorio-app-bootstrap">${fs.readFileSync(
              path.resolve(__dirname, 'src/lib/appBootstrap.js'),
              'utf8'
            )}</script>`
          )
      }
    },
    react(),
    tailwindcss(),
    agentSkillsIndex(),
    prerenderLandingPage()
  ],
  server: {
    cors: true,
    host: true,
    fs: {
      // Allow serving files from one level up from the package root
      allow: ['..']
    }
  },
  assetsInclude: ['**/*.sql'],
  build: {
    rollupOptions: {
      output: {
        assetFileNames: (assetInfo) => {
          const info = assetInfo.name?.split('.') || []
          const ext = info.at(-1)
          if (/png|jpe?g|svg|gif|tiff|bmp|ico/i.test(ext || '')) {
            return `assets/images/[name]-[hash][extname]`
          }
          return `assets/[name]-[hash][extname]`
        },
        chunkFileNames: `assets/[name]-[hash].js`,
        entryFileNames: `assets/[name]-[hash].js`
      }
    }
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  }
})
