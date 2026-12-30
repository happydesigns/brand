import assert from 'node:assert/strict'
import { get } from 'node:http'

const production = 'brand.happydesigns.de'
const port = Number(process.argv[2] || 8787)

function read(host, path) {
  return new Promise((resolve, reject) => {
    const headers = { host, accept: 'text/html' }
    get({ hostname: '127.0.0.1', port, path, headers }, (res) => {
      let body = ''
      res.setEncoding('utf8')
      res.on('data', chunk => body += chunk)
      res.on('error', reject)
      res.on('end', () => resolve({ status: res.statusCode, robots: res.headers['x-robots-tag'] || '', body }))
    }).on('error', reject)
  })
}

for (const host of [production, 'review.workers.dev']) {
  for (const path of ['/', '/docs/guide/colors', '/docs/guide/missing-test-page']) {
    const missing = path.endsWith('missing-test-page')
    const hidden = host !== production || missing
    const { status, robots, body } = await read(host, path)
    assert.equal(status, missing ? 404 : 200, host + path)
    assert.equal(robots.includes('noindex'), hidden, host + path)
    const meta = body.match(/<meta name="robots"[^>]*>/g) || []
    assert.equal(meta.length, 1)
    assert.match(meta[0], hidden ? /content="noindex/ : /content="index/)
    if (!missing) {
      const urls = [...body.matchAll(/<link rel="canonical" href="([^"]+)"/g)]
      assert.deepEqual(urls.map(match => match[1]), [`https://${production}${path}`])
    }
  }
}
