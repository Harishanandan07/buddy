import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// In development, serve /api/viva from the same code the Vercel function uses,
// so the AI works with `npm run dev` too. The key is read from .env.local
// (never bundled into the browser code: it has no VITE_ prefix).
function vivaApi() {
  return {
    name: 'viva-api',
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), 'ANTHROPIC_')
      for (const [k, v] of Object.entries(env)) process.env[k] ??= v

      server.middlewares.use('/api/viva', async (req, res) => {
        const { handleViva, MAX_BODY_BYTES } = await server.ssrLoadModule('/server/viva-core.js')
        const send = (status, json, headers = {}) => {
          res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers })
          res.end(JSON.stringify(json))
        }
        let body = null
        if (req.method === 'POST') {
          const chunks = []
          let size = 0
          for await (const c of req) {
            size += c.length
            if (size > MAX_BODY_BYTES) return send(413, { error: 'too_large', message: 'That is too much text to send at once.' })
            chunks.push(c)
          }
          try {
            body = JSON.parse(Buffer.concat(chunks).toString('utf8') || 'null')
          } catch {
            return send(400, { error: 'bad_request', message: 'Send a JSON body.' })
          }
        }
        const out = await handleViva({ method: req.method, body, ip: req.socket.remoteAddress })
        send(out.status, out.json, out.headers)
      })
    },
  }
}

// Bunk, Bell and Letter Buddy are prebuilt into public/<slug>/ (npm run apps).
// Serve each one's index.html for its pages, like vercel.json does on the live
// site; without this, /bunk/ falls through to the hub and shows "not found".
const CHILD_APP = /^\/(bunk|bell|letter)(\/[^.]*)?$/
function childApps() {
  const route = (req, res, next) => {
    const [path, query = ''] = req.url.split('?')
    const m = path.match(CHILD_APP)
    if (!m) return next()
    if (!m[2]) {
      // "/bunk" -> "/bunk/", so the app's relative files resolve
      res.writeHead(301, { Location: `/${m[1]}/${query && `?${query}`}` })
      return res.end()
    }
    req.url = `/${m[1]}/index.html${query && `?${query}`}`
    next()
  }
  return {
    name: 'child-apps',
    configureServer: (server) => void server.middlewares.use(route),
    configurePreviewServer: (server) => void server.middlewares.use(route),
  }
}

export default defineConfig({
  plugins: [react(), vivaApi(), childApps()],
  test: { environment: 'node' },
})
