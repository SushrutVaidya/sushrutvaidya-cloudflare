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
