// Copied alongside Nitro's generated entry by build:worker.
import nitro from './index.mjs'

export default {
  ...nitro,
  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    const preview = url.hostname !== 'brand.happydesigns.de'
    if (preview && url.pathname === '/robots.txt') {
      // Crawlers need access to see noindex. Don't advertise a preview sitemap.
      return new Response('User-agent: *\nAllow: /\n', { headers: { 'X-Robots-Tag': 'noindex' } })
    }

    let response
    if (request.method === 'GET' || request.method === 'HEAD') {
      response = await env.ASSETS.fetch(request)
    }
    if (!response || response.status === 404) {
      response = await nitro.fetch(request, env, ctx)
    }
    if (!preview && response.status < 400) return response

    const result = new Response(response.body, response)
    result.headers.set('X-Robots-Tag', 'noindex, nofollow')
    if (!result.body || !result.headers.get('Content-Type')?.startsWith('text/html')) return result

    result.headers.delete('ETag')
    return new globalThis.HTMLRewriter()
      .on('meta[name="robots"]', { element: tag => tag.remove() })
      .on('head', {
        element(head) {
          head.append('<meta name="robots" content="noindex, nofollow">', { html: true })
        }
      })
      .transform(result)
  }
}
