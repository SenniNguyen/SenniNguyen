import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
export function preview(port = 4173) {
  return createServer(async (req, res) => {
    try {
      const { pathname, searchParams } = new URL(req.url, 'http://localhost')
      const home = pathname === '/' || pathname === '/preview/index.html'
      if (!home && !/^\/profile\/cards\/(dark|light)\/[\w.-]+\.svg$/.test(pathname)) {
        res.writeHead(404).end()
        return
      }
      let body = await readFile(home ? 'preview/index.html' : '.' + pathname, 'utf8')
      if (home) {
        const readme = await readFile('README.md', 'utf8')
        body = body.replace('<!--profile-->', () => readme)
      }

      if (!home && searchParams.has('still'))
        body = body.replace('</style>', '*{animation:none!important}</style>')
      res.writeHead(200, {
        'Content-Type': home ? 'text/html; charset=utf-8' : 'image/svg+xml',
        'Cache-Control': 'no-store',
      })
      res.end(body)
    } catch {
      res.writeHead(404).end()
    }
  }).listen(port, '127.0.0.1', function () {
    console.log('http://127.0.0.1:' + this.address().port + '/')
  })
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) preview(Number(process.env.PORT || 4173))
