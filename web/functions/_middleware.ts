/**
 * Host-based shell selection for Cloudflare Pages.
 *
 * One Pages project serves both hosts off one build:
 *   - sushrutvaidya.in            → the full portfolio (index.html)
 *   - loglens.sushrutvaidya.in    → the standalone loglens product page
 *                                   (public/loglens.html, self-contained static
 *                                   HTML with its own baked-in SEO)
 *
 * Two host rules live here, both deliberately in code rather than _redirects:
 *
 * 1. The apex /loglens → subdomain 301. A _redirects rule cannot be
 *    host-conditional, and the same path must NOT redirect on the loglens
 *    host — see rule 2 for why that collision breaks everything.
 *
 * 2. Loglens-host navigations serve /loglens.html via the ASSETS binding.
 *    Pretty URLs 308-redirects that internal fetch to /loglens, which the
 *    asset layer then serves from loglens.html — one harmless hop, as long
 *    as no _redirects rule matches /loglens. (The old setup had both: the
 *    308 landed on the 301, the fetch followed it to the root, and every
 *    loglens-host page silently served index.html instead.)
 *
 * API routes fall through untouched: without the explicit /api/ check, an
 * extension-less path like /api/stats on the loglens host would be captured
 * by rule 2 and answered with the product page instead of JSON.
 */

interface Env {
  // Pages exposes the static-asset server as this fetcher binding.
  ASSETS: { fetch: (input: Request | string | URL) => Promise<Response> }
}

interface Ctx {
  request: Request
  env: Env
  next: () => Promise<Response>
}

export const onRequest = async (context: Ctx): Promise<Response> => {
  const url = new URL(context.request.url)
  // Wrangler's local server keeps request.url on localhost, while browsers
  // correctly send the requested domain in Host. Reading Host makes local
  // custom-domain testing match Cloudflare production behavior.
  const host = (context.request.headers.get('host') ?? url.hostname).split(':')[0]
  const isLoglensHost = /^loglens\./i.test(host)
  const path = url.pathname
  const looksLikeFile = /\.[a-z0-9]+$/i.test(path)

  // 1. Apex canonicalization: /loglens permanently moves to the subdomain so
  //    there is a single canonical product URL. Handled here, not in
  //    _redirects, so it can be host-conditional (see header comment).
  if (!isLoglensHost && (path === '/loglens' || path === '/loglens/')) {
    return Response.redirect('https://loglens.sushrutvaidya.in/', 301)
  }

  // 2. Files and all API routes fall through to normal routing (static asset
  //    serving, Pages Functions). The /api/ check must come before the
  //    file-like check: /api/stats has no extension and would otherwise be
  //    captured by the product-page handler below.
  if (path.startsWith('/api/') || looksLikeFile) {
    return context.next()
  }

  // 3. Loglens-host navigation: serve the standalone product page at every
  //    non-file, non-API path. The internal fetch of /loglens.html is 308'd
  //    by Pretty URLs to /loglens and served from loglens.html — safe now
  //    that no _redirects rule matches that path (rule 1 lives in code).
  if (isLoglensHost) {
    return context.env.ASSETS.fetch(new URL('/loglens.html', url.origin))
  }

  return context.next()
}