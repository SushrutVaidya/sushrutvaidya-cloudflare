/**
 * Host-based shell selection for Cloudflare Pages.
 *
 * One Pages project serves both hosts off one build:
 *   - sushrutvaidya.in            → the full portfolio (index.html)
 *   - loglens.sushrutvaidya.in    → the standalone loglens product page
 *
 * The build emits the product page twice: dist/loglens.html (direct link) and
 * dist/loglens-site/index.html (directory index, via the loglensDirectoryIndex
 * plugin in vite.config.ts). Navigations on the loglens.* host fetch the
 * directory index: fetching '/loglens.html' trips clean-URL handling in
 * `wrangler pages dev` (308 → /loglens → the _redirects 301 rule → the /*
 * SPA fallback), which ends at the portfolio shell. A directory index with a
 * trailing slash is served as-is, locally and in production.
 *
 * File-like requests (fonts, scripts, images) are served from disk; if one
 * resolves to the /* SPA fallback (HTML for a missing file) the product page
 * is served instead, so the portfolio shell never leaks onto the product host.
 * All apex requests fall through to normal static serving + _redirects.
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
  const looksLikeFile = /\.[a-z0-9]+$/i.test(url.pathname)

  if (!isLoglensHost) return context.next()

  const productPage = () => context.env.ASSETS.fetch(new URL('/loglens-site/', url.origin))

  if (!looksLikeFile) return productPage()

  const asset = await context.env.ASSETS.fetch(new URL(url.pathname + url.search, url.origin))
  const type = asset.headers.get('content-type') ?? ''
  // A real file serves with its own content type; the SPA fallback answers a
  // missing file-like path with the portfolio HTML (200, text/html). Swap that
  // for the product page so unknown paths never return the portfolio shell.
  if (asset.ok && type.includes('text/html')) return productPage()
  return asset
}
