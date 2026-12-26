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
