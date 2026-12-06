import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

const API_ROUTES: Record<string, 'GET' | 'POST'> = {
  '/api/availability': 'GET',
  '/api/book': 'POST',
  '/api/subscribe': 'POST',
  '/api/kit-webhook': 'POST',
  '/api/cron/sync-kit': 'GET',
}

// Vite only prints HMR and errors; this prints every dev request so the terminal shows all traffic.
function requestLog(): Plugin {
  return {
    name: 'request-log',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const start = performance.now()
        res.on('finish', () => {
          const ms = Math.round(performance.now() - start)
          server.config.logger.info(`${req.method} ${req.url} ${res.statusCode} ${ms}ms`, { timestamp: true })
        })
        next()
      })
    },
  }
}

// Vercel serves api/ in production; this runs the same handlers under `vite` so the API works in dev.
function apiRoutes(): Plugin {
  return {
    name: 'api-routes',
    configureServer(server) {
      // Handlers read secrets from process.env as they do on Vercel; Vite only exposes VITE_ vars by default.
      const env = loadEnv(server.config.mode, server.config.root, '')
      for (const [key, value] of Object.entries(env)) process.env[key] ??= value

      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost')
        const method = API_ROUTES[url.pathname]
        if (!method || req.method !== method) return next()

        const chunks: Buffer[] = []
        for await (const chunk of req) chunks.push(chunk as Buffer)
        const rawBody = Buffer.concat(chunks)

        const headers = new Headers()
        for (const [name, value] of Object.entries(req.headers)) {
          if (value !== undefined) headers.set(name, Array.isArray(value) ? value.join(', ') : value)
        }
        // Vercel sets this from the client socket; signup consent records the IP from it.
        if (!headers.has('x-forwarded-for') && req.socket.remoteAddress) {
          headers.set('x-forwarded-for', req.socket.remoteAddress.replace(/^::ffff:/, ''))
        }
        const request = new Request(url, { method, headers, body: method === 'GET' ? undefined : rawBody })

        const { logger } = server.config
        if (method !== 'GET') logger.info(`  -> ${rawBody.toString()}`, { timestamp: true })

        try {
          const handlers = await server.ssrLoadModule(`${url.pathname}.ts`)
          const response: Response = await handlers[method](request)
          const body = await response.text()
          logger.info(`  <- ${response.status} ${body}`, { timestamp: true })
          res.statusCode = response.status
          response.headers.forEach((value, name) => res.setHeader(name, value))
          res.end(body)
        } catch (error) {
          logger.error(`  !! ${url.pathname} threw: ${error instanceof Error ? error.stack : String(error)}`, { timestamp: true })
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Internal error' }))
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), requestLog(), apiRoutes()],
})
