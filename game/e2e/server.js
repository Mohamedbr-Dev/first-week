// Vite dev server that also records every request reaching /probe/*.
import { createServer } from 'vite'

const hits = []
const probe = {
  name: 'probe',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (req.url.startsWith('/probe-hits')) return res.end(JSON.stringify(hits))
      if (!req.url.startsWith('/probe/')) return next()
      hits.push(req.url)
      res.setHeader('Access-Control-Allow-Origin', '*')
      res.setHeader('Content-Type', 'text/javascript')
      res.end('export default 1;'.replace('export default ', ''))
    })
    server.httpServer.on('upgrade', (req, socket) => {
      if (!req.url.startsWith('/probe/')) return
      hits.push(req.url)
      socket.destroy()
    })
  },
}

const server = await createServer({ plugins: [probe], server: { port: 4199, strictPort: true } })
await server.listen()
