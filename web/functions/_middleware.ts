/**
 * Host-based shell selection for Cloudflare Pages.
 *
 * One Pages project serves both hosts off one build:
 *   - sushrutvaidya.in            → the full portfolio (index.html)
 *   - loglens.sushrutvaidya.in    → the standalone loglens product page
 *                                   (public/loglens.html, self-contained static
 *                                   HTML with its own baked-in SEO)
 *
 * Three rules live here, all deliberately in code rather than _redirects:
 *
 * 1. The apex /loglens → subdomain 301. A _redirects rule cannot be
 *    host-conditional, and the same path must NOT redirect on the loglens
 *    host — see rule 3 for why that collision breaks everything.
 *
 * 2. DevQuest navigations serve the static sub-app copied in from the repo
 *    root by scripts/publish-devquest.mjs, straight from the ASSETS binding.
 *    Its .html game pages must bypass Pretty URLs: a 308 to the extensionless
 *    path lands on the SPA fallback, which answers with the React shell
 *    instead of the game.
 *
 * 3. Loglens-host navigations serve /loglens.html via the ASSETS binding.
 *    Pretty URLs 308-redirects that internal fetch to /loglens, which the
 *    asset layer then serves from loglens.html — one harmless hop, as long
 *    as no _redirects rule matches /loglens. (The old setup had both: the
 *    308 landed on the 301, the fetch followed it to the root, and every
 *    loglens-host page silently served index.html instead.)
 *
 * API routes fall through untouched: without the explicit /api/ check, an
 * extension-less path like /api/stats on the loglens host would be captured
 * by rule 3 and answered with the product page instead of JSON.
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

  // 2. DevQuest static sub-app (see header comment). Gated off the loglens
  //    host so the subdomain keeps answering only with the product page.
  if (!isLoglensHost) {
    if (path === '/devquest') {
      // Bare path: send to the directory so the entry document resolves.
      return Response.redirect(new URL('/devquest/', url.origin).href, 308)
    }
    if (path === '/devquest/') {
      // landing.html is the sub-app's entry; the build copies it to
      // index.html, so both names serve the same document.
      return context.env.ASSETS.fetch(new URL('/devquest/index.html', url.origin))
    }
    if (path.startsWith('/devquest/')) {
      // Games, scripts, styles, media — served as-is. Fetching through the
      // ASSETS binding bypasses Pretty URLs, so /devquest/captcha.html and
      // the other .html pages are not 308'd into the SPA fallback.
      return context.env.ASSETS.fetch(url)
    }
  }

  // 3. Files and all API routes fall through to normal routing (static asset
  //    serving, Pages Functions). The /api/ check must come before the
  //    file-like check: /api/stats has no extension and would otherwise be
  //    captured by the product-page handler below.
  if (path.startsWith('/api/') || looksLikeFile) {
    return context.next()
  }

  // 4. Loglens-host navigation: serve the standalone product page at every
  //    non-file, non-API path. The internal fetch of /loglens.html is 308'd
  //    by Pretty URLs to /loglens and served from loglens.html — safe now
  //    that no _redirects rule matches that path (rule 1 lives in code).
  if (isLoglensHost) {
    return context.env.ASSETS.fetch(new URL('/loglens.html', url.origin))
  }

  return context.next()
}