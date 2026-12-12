import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { Readable } from 'node:stream'
import { handle } from './api/index.js'

function api(server) {
  server.middlewares.use(async (req, res, next) => {
    if (!req.url.startsWith('/api/')) return next()
    try {
      const init = { method: req.method, headers: req.headers }
      if (!['GET', 'HEAD'].includes(req.method))
        Object.assign(init, { body: Readable.toWeb(req), duplex: 'half' })
      const response = await handle(new Request('http://localhost' + req.url, init))
      res.writeHead(response.status, Object.fromEntries(response.headers))
      res.end(Buffer.from(await response.arrayBuffer()))
    } catch {
      res.writeHead(400)
      res.end()
    }
  })
}
export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
    { name: 'agrisense-api', configureServer: api, configurePreviewServer: api },
  ],
  server: {
    watch: { ignored: ['**/.local/**', '**/test-results/**', '**/docs/**'] },
    fs: {
      deny: [
        '.env',
        '.env.*',
        '*.{crt,pem}',
        '**/.git/**',
        '**/.local/**',
        '**/models/**',
        '**/server/**',
      ],
    },
  },
})
