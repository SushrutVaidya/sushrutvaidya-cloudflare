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
