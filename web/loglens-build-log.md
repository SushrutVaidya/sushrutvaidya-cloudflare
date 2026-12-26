# loglens page build log

## Phase 0: recon

- Vite has two HTML entries in `web/vite.config.ts`: `main` -> `web/index.html` and `loglens` -> `web/loglens.html`.
- `web/loglens.html` is the old React shell (#root + /src/main.tsx), to be replaced by a static page.
- `web/functions/_middleware.ts` serves `/loglens.html` for non-file navigation requests on hosts matching `loglens.*`. Existing behaviour left intact unless Phase 7 is simple.
- `web/public/` currently contains `_redirects`, `audio/`, a Google verification file, `robots.txt`, and `sitemap.xml`.
- Cloned `https://github.com/SushrutVaidya/loglens` to `/tmp/loglens-src`. README confirms the install command, flags, supported formats, and that `--since` is not implemented.
- Line shapes checked from `demo/mixed.log`, tests, and architecture notes: JSON line, logfmt `level= ts= msg=`, journald short-iso `ts host ident[pid]: payload`, klog `E0815 09:00:57.001456 1 kubelet.go:1893] ...`, Airflow `[ts] {file:line} WARNING - ...`.
- Network grep in the loglens source main tree (`java.net`, `HttpClient`, `URLConnection`, `Socket`) found nothing, so the "Does it send my logs anywhere?" question is included.
- No blockers found.

## Phase 1: real samples

- Downloaded release binary `loglens-macos-arm64`; `--version` is `loglens 0.2.4s`.
- Wrote 45 synthetic lines in `web/public/loglens/samples/incident.log` for a DNS outage (JSON, logfmt, syslog, klog, Airflow; hosts `*.example.net`, IPs `192.0.2.0/24`, made-up ids).
- Saved unchanged binary output to `hero-stats.txt`, `lines.txt`, four session step files, and five `pair-*.txt` files. All commands are listed in `COMMANDS.txt`.
- Real stats show 45 lines, 23 ERROR / 8 WARN / 13 INFO / 1 DEBUG, top problem `19x ERROR DNS lookup for payments.example.net timed out`, and `errors peaked at 10:22 (21 in that minute)`. `step-4-stats.txt` is the same real `--stats --quiet` output as the hero.
- All output files are non-empty and generated from the listed commands.

## Phase 2: fonts and tokens

- Installed `@fontsource/instrument-sans` and `@fontsource/martian-mono` with `--no-save`; copied only the four latin `normal` woff2 files (Instrument Sans 400/600, Martian Mono 400/500) to `web/public/loglens/fonts/`.
- Preloaded Instrument Sans 400 and Martian Mono 400; all `@font-face` rules use `font-display: swap`.
- Tokens and base styles are in the inline `<style>` block at the top of `web/loglens.html`, with dark values under `prefers-color-scheme: dark`.
- Contrast ratios (WCAG, all pass 4.5:1):
  - Light: text on bg 14.45:1; muted on bg 6.74:1; accent on bg 5.44:1; pane-text on pane 12.75:1; err on pane 6.50:1; warn on pane 8.46:1; info on pane 7.35:1; dim on pane 5.44:1.
  - Dark: text on bg 13.95:1; muted on bg 7.49:1; accent on bg 8.64:1; pane-text on pane 14.55:1; err on pane 7.41:1; warn on pane 9.65:1; info on pane 8.38:1; dim on pane 6.21:1.

## Phase 3: complete static page

- Replaced `web/loglens.html` with a plain static document: header, hero, format pairs, four session steps, formats, why, install, questions, planned, footer.
- All panes are `<pre><code tabindex="0">`; their text content matches the saved sample files exactly, including leading/trailing newlines.
- No JavaScript is present yet. All five format pairs are visible by default.
- Added visible skip link and `:focus-visible` outlines.
- Built with `npm run build`: `dist/loglens.html` is 36.46 kB (6.56 kB gzip). `curl -s file://.../dist/loglens.html` finds the H1, the install command, and `distinct problems`.
- No banned words, em dashes, en dashes, or emoji found in the page.

## Phase 4: progressive enhancement

- Added one inline script (9,489 bytes, under 10KB) at the end of `web/loglens.html`, plus one hidden `<template id="raw-lines">` holding the 14 raw `incident.log` lines used by the hero resolve.
- Hero resolve: 14 raw lines show first, hold for 400ms, raw lines fade out line by line (120ms duration, 10ms stagger), and the 21 non-empty stats lines fade in with a 25ms stagger (160ms duration). The resolve phase after the hold runs for 820ms, under the 900ms limit. `Run again` replays it. With reduced motion or no JavaScript the final stats show immediately and `Run again` stays hidden. Stats text content remains identical to `hero-stats.txt`; hero pane height is 553.92px and figure height 601.92px both with and without JavaScript (no layout shift).
- Copy buttons: all command blocks and the sticky bar copy their command text, change the label and accessible name to `Copied` for 1.2s, and announce the result in a visually hidden `aria-live="polite"` region. Button min-width reserves space for the longer label.
- Format picker: clicking or using arrow keys, Home or End selects one format and sets `aria-pressed`; with JavaScript off all five pairs remain visible. X-ray `data-k` spans get `tabindex` only while their pair is active; hover/focus adds `hl` to the matching field on the other side, a colour-only change. Klog output from the binary has no source field, so its raw file:line has no output counterpart to highlight; timestamps, levels and messages match in all five pairs.
- Error bar: 21 block characters represent the real `errors peaked at 10:22 (21 in that minute)` line. It is static with no JavaScript or reduced motion and grows once with `scaleX` when scrolled into view.
- Sticky install bar is fixed and hidden by default, appears with `transform`/`opacity` after the hero leaves the viewport, and carries the install command and a copy button.
- Footer log line renders the visitor local time when JavaScript runs, with `2026-08-15 10:25:05 INFO page served` as the static fallback.
- Added the ASCII banner comment at the top of the file and a console message with the install command.
- Animations use only `transform` and `opacity`; interaction feedback is 120-180ms with `cubic-bezier(0.2, 0.8, 0.2, 1)`; reduced motion disables transitions and the hero/error-bar animation.
- Checked the built preview with Playwright (system Chrome): with JavaScript disabled all five pairs are visible, the hero stats text matches the sample exactly, footer fallback and error bar are static, and the sticky bar stays hidden. With JavaScript enabled: copy label/aria/status and clipboard work; ArrowRight selects logfmt; X-ray highlights one matching span; sticky bar becomes visible after scrolling past the hero; Run again replays and finishes cleanly; no page errors. At 360px viewport `scrollWidth` is 360 with no page horizontal scroll, and panes scroll internally.

## Phase 5: head and metadata

- Set description equal to the hero sub text, canonical `https://loglens.sushrutvaidya.in/`, Open Graph and Twitter tags pointing at `https://loglens.sushrutvaidya.in/loglens/og.png`, light/dark `theme-color`, and an inline SVG data-URI favicon (lowercase `l` on `#14202A`).
- Added `SoftwareApplication` JSON-LD: name `loglens`, operatingSystem `macOS, Linux, Windows`, license `Apache-2.0`, plus description and URL. The page has one inline JavaScript script (9,489 bytes) and one JSON-LD script.
- Created `web/public/loglens/robots.txt` and `web/public/loglens/sitemap.xml`. The sitemap lists the canonical `https://loglens.sushrutvaidya.in/`; the robots file points to the file's served path `https://loglens.sushrutvaidya.in/loglens/sitemap.xml`.
- Rendered `web/public/loglens/og.png` (1200x630 PNG, 92,847 bytes) with Playwright from a local HTML file using the real `hero-stats.txt`, the page fonts, light tokens and dark pane style. The pane fits without clipping.
- Built and verified the built `dist/loglens.html`: description equals the hero sub text, canonical/OG/Twitter links are present, JSON-LD parses, and `dist/loglens/og.png`, robots and sitemap are emitted.

## Phase 6: quality checks

- Ran `npm ci && npm run build` in `web/`; both exited 0. Reinstalled Playwright with `--no-save` for the browser checks; `package.json` and the lockfile stayed unchanged.
- Lighthouse (mobile, headless system Chrome, `npx --yes lighthouse`) on the preview at `http://127.0.0.1:4173/loglens.html`: performance 100, accessibility 100, SEO 100. FCP 0.7s, LCP 0.7s, TBT 0ms, CLS 0, Speed Index 0.8s.
- `dist/loglens.html` is 56,078 bytes raw, 10,697 bytes gzip -9 and 10,745 bytes gzip -6 (limit 40KB).
- `dist/loglens` without `fonts/` is 110,615 bytes (110.61KB decimal, 108.02KiB; limit 150KB), including `og.png` at 92,847 bytes and the sample files. Fonts are 55,264 bytes.
- At 360px width, page `scrollWidth` is 360 with no horizontal page scroll, with and without JavaScript. Panes keep `overflow-x: auto` and scroll internally (hero 596px content in 318px client width; step panes up to 1,797px in 318px).
- With JavaScript disabled at 360px and 1280px: all five format pairs are visible, the hero stats text matches `hero-stats.txt`, `Run again` is not displayed, the error bar has no transform, the sticky install bar stays hidden, and the footer shows the static `2026-08-15 10:25:05 INFO page served` fallback. No page errors with JavaScript enabled.

## Phase 7: optional 404 on the loglens host (skipped)

- Read `web/functions/_middleware.ts`. The change was not straightforward to make safely, so it was skipped as the spec allows; `web/functions/_middleware.ts` is unchanged and no 404 page was added.
- Tested a candidate with `wrangler pages dev dist` (Wrangler 4.177.0) and a `loglens.sushrutvaidya.in` host. `context.env.ASSETS.fetch` applies the existing `web/public/_redirects` SPA fallback (`/* /index.html 200`), so an unknown path such as `/missing` returns HTTP 200 with the portfolio `index.html` (same ETag as `/index.html`), not a 404. The Pages asset binding exposes no simple existence check, so telling a real static file from the SPA fallback would need fragile body or ETag comparison against `index.html`.
- Wrangler's HTML handling also redirects `.html` paths (`/loglens.html` -> 308 `/loglens`, then the `_redirects` rule sends `/loglens` to `https://loglens.sushrutvaidya.in/`). In that local test, even the existing `ASSETS.fetch('/loglens.html')` resolved to the portfolio `index.html`, so changing this middleware without breaking existing behavior would not be simple. Left untouched for a separate deployment-focused fix.

## Phase 8: finish

- Final build passed and `dist/loglens` contains `og.png`, `robots.txt`, `sitemap.xml`, `samples/` and `fonts/` only.
- Final browser check at 360px in dark mode with reduced motion: background `rgb(16, 23, 28)`, text `rgb(220, 227, 232)`, page `scrollWidth` 360, no hero animation or replay button, error bar has no transform, format pairs collapse to the active one, and no page errors. Dark mode with normal motion shows the dark pane `rgb(11, 18, 23)`.
- `git diff main --name-only` lists only `web/loglens-build-log.md`, `web/loglens.html` and files under `web/public/loglens/`; no package, config, or unrelated files changed. Nothing pushed or deployed.
- Session 1 layout fixes: install bar moved below hero grid and tinted, picker pairs stacked and wrapped, error bar removed, step 4 compacted to three lines, formats section replaced by picker note, pane leading newlines trimmed.
- M2: added 700ms H1 word intro and sub/install fade, 4.8s kinetic rolling headline, and picker token-flight button with FLIP clones and auto trigger, with reduced-motion fallbacks.
- M3: details pack: header theme toggle setting data-theme on html with localStorage persistence in try/catch, head pre-paint theme script, theme-color meta sync, and a 500ms clip-path circle view-transition reveal from the button centre with instant switch when unsupported or reduced motion; copy buttons morph to an SVG stroke-dashoffset check drawn in 300ms and revert after 1.2s with the aria-live announcement kept; magnetic install copy button shifts up to 6px within 80px of a fine pointer and eases back on leave, hover:hover only; pane spotlight is an 8% radial background driven by --spot-x/--spot-y set on pointermove inside rAF, hover:hover only; static feTurbulence grain on body::before at opacity .04 with pointer-events none; footer wordmark in the mono face spans the footer width, clipped at the bottom edge, and rises via --p from a rAF-throttled scroll listener, static under reduced motion. Checks: Playwright matrix 1280x900 and 390x844, light and dark, JS on and off, all pass; toggle persists across reload; check icon appears in 6ms and reverts by 1.4s; spotlight and magnet inert under touch emulation; worst contrast over grain 5.02:1 light and 6.98:1 dark; Lighthouse accessibility 100.
- M4: smooth scroll via Lenis 1.3.32 installed with --no-save and its single minified file copied to web/public/loglens/lenis.min.js, loaded with defer and instantiated on DOMContentLoaded only when prefers-reduced-motion is not set; data-lenis-prevent on panes and command rows keeps their wheel gestures native; a custom anchor handler prevents the default jump, scrolls to the target computed from the real scrollY, pushes the hash, and moves focus to the target for keyboard users; keyboard scrolling stays native. Checks: Playwright at 1280x900 and 390x844, #install anchor lands within 0.2px of target, ArrowDown and PageDown scroll, wheel over panes is not hijacked and panes keep internal scroll, M1 story --p matches the scroll formula mid-scroll and reaches 1.0000 at the page bottom with footer --p 1.000, Lenis does not start under reduced motion or with JavaScript off, no mobile horizontal overflow.
- M1: added the scroll-driven story under the hero: 400vh on desktop and 300vh below 860px, sticky 100vh stage, `--p` progress set in rAF from scroll; first 24 raw `incident.log` lines and matching 24 `lines.txt` lines unchanged in order; stages cover the dim raw wall, staggered json/logfmt/syslog/klog/airflow tags, staggered raw-to-readable crossfade with non-error lines at 35% and ERROR full colour, and scaleY/translateY compression into the real hero `--stats` pane; no-JS, reduced-motion and script-failure fallbacks show the readable lines, stats pane and four caption headings stacked at auto height. Checks: Playwright 1280x900 and 390x844 pass all stage, fallback, exact-text, sticky and overflow checks; existing layout, M2, M3 and Lighthouse accessibility 100 checks still pass.
- R1: rebuilt the headline roller with an inline-block overflow-hidden container padded 0.16em and margined -0.16em; each word span includes its full stop, sits absolute at top 0.16em, and moves by translateY only (0 resting, 130% incoming, -130% outgoing); width is set in JS to the incoming word before each 300ms ease roll; hover, focus and click replay the roll once; reduced motion keeps the static `log file.` without a roll. Replaced the footer wordmark with an inline SVG text in Martian Mono, viewBox 0 0 1000 220, textLength 1000 with spacingAndGlyphs, preserveAspectRatio xMidYMax meet, width 100% of the content area, showing the top 62% of the glyph ink with the bottom clipped; footer --p clamps to 1 at page bottom. Added the No log handy download block above Step 1 with the sample incident.log curl command, four copy-able pipe commands under Step 1 with no output panes, and replaced the Step 4 condensed pane with the three-line explanation list. Checks: Playwright at 1280x900 and 390x844 pass roller intersection max two spans / one at rest, word bottom at or above container bottom, period within 0.00px of the word edge, headline baseline alignment, replay via hover/focus/click, footer SVG edges flush with content at both widths, scrollWidth equal to viewport, sample path 200 from preview, all copy buttons write the exact commands, Step 4 contains no api 15 text, and reduced-motion and JS-off fallbacks; Lighthouse accessibility stays 100.
