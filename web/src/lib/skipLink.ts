/**
 * Skip-link target for the app shell, by route.
 *
 * The home page (OneThread) renders its own skip link aimed at the #work
 * scene, and App.tsx hides the shell link there. Every other route has no
 * #work anchor at all, so the shell link targets the page's <main id="main">
 * instead — a link that always pointed at #work was a dead anchor on /about,
 * the case studies, and 404s.
 */
export interface SkipLinkTarget {
  href: string
  label: string
}

export function skipLinkTarget(pathname: string): SkipLinkTarget {
  if (pathname === '/') return { href: '#work', label: 'Skip to work' }
  return { href: '#main', label: 'Skip to content' }
}