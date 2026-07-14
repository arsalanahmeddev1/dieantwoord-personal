import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SITE = path.join(__dirname, 'public', 'site')

/**
 * Serve original Framer HTML as the top-level document (not in an iframe),
 * so Lenis + scroll animations see pathname "/" like dieantwoord.com.
 */
const PAGE_MAP = {
  '/': 'index.html',
  '/index.html': 'index.html',
  '/about': 'about.html',
  '/about.html': 'about.html',
  '/the-angel': 'the-angel.html',
  '/the-angel.html': 'the-angel.html',
}

function resolveSiteFile(urlPath) {
  const clean = (urlPath || '/').split('?')[0].split('#')[0]
  if (PAGE_MAP[clean]) return path.join(SITE, PAGE_MAP[clean])
  const lyrics = clean.match(/^\/lyrics\/([^/]+?)(?:\.html)?\/?$/)
  if (lyrics) return path.join(SITE, 'lyrics', `${lyrics[1]}.html`)
  return null
}

function sendHtml(filePath, res, next) {
  if (!filePath || !fs.existsSync(filePath)) return next()
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  fs.createReadStream(filePath).pipe(res)
}

function dieAntwoordSite() {
  return {
    name: 'dieantwoord-site',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next()
        const file = resolveSiteFile(req.url || '/')
        if (!file) return next()
        return sendHtml(file, res, next)
      })
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next()
        const file = resolveSiteFile(req.url || '/')
        if (!file) return next()
        const rel = path.relative(SITE, file)
        return sendHtml(path.join(__dirname, 'dist', 'site', rel), res, next)
      })
    },
    closeBundle() {
      const dist = path.join(__dirname, 'dist')
      const distSite = path.join(dist, 'site')
      if (!fs.existsSync(distSite)) return

      // Put Framer pages at dist root so live pathname is "/" (Lenis + scroll work)
      fs.copyFileSync(path.join(distSite, 'index.html'), path.join(dist, 'index.html'))
      fs.copyFileSync(path.join(distSite, 'about.html'), path.join(dist, 'about.html'))
      fs.copyFileSync(path.join(distSite, 'the-angel.html'), path.join(dist, 'the-angel.html'))

      const lyricsSrc = path.join(distSite, 'lyrics')
      const lyricsDest = path.join(dist, 'lyrics')
      fs.mkdirSync(lyricsDest, { recursive: true })
      for (const name of fs.readdirSync(lyricsSrc)) {
        if (name.endsWith('.html')) {
          fs.copyFileSync(path.join(lyricsSrc, name), path.join(lyricsDest, name))
        }
      }
    },
  }
}

export default defineConfig({
  appType: 'mpa',
  plugins: [react(), dieAntwoordSite()],
})
