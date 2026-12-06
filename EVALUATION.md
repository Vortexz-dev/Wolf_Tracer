# Milestone 2 · R10 application evaluation

On 6 December 2026, the existing R10 web application ran from the 37 hash-verified files in the [audited commit](https://github.com/Vortexz-dev/Wolf_Tracer/tree/7ac30c18f194ca4318f6835560833f90583babf9). The production entry point was `node server.mjs` on loopback. A disposable Chrome 158.0.8127.108 profile rendered the page on Windows. Headless Chrome received mouse events through the DevTools protocol. The test read the rendered results and the actual downloaded JSON. Run exit code **0**.

| R10 mode | Reproduction | Observed in the rendered application |
| --- | --- | --- |
| Kişi | Choose Kişi → Örnek → Araştır | 3 cards; first visible title “Ada Neon / Relay Atlas”. Turning off the example and entering `https://example.org/public-profile` as the known site produced 1 user-supplied source card with score 0. |
| Yer / Konum | Choose Yer / Konum → Örnek → Araştır | 2 cards; “Kuzey Feneri” displayed. The custom form exposed 12 fields including region, sign, terrain and transport. |
| Zaman | Choose Zaman → Örnek → Araştır | 3 cards; “Etkinlik programı” displayed. |
| Kaynak | Choose Kaynak → Örnek → Araştır | 2 cards; “Yayımlayanın arşivi” displayed. Click JSON indir to download and parse the resulting case file. |

All four built-in examples identified their data as fictional and logged zero network calls for that example. These counts measure rendering of examples. The tested custom profile URL is synthetic and is correctly labelled as user supplied.

### Export and failure receipts

```text
Chrome/158.0.8127.108
person 3 | place 2 | time 3 | source 2
manual public URL: 1 card, score 0
export Wolf_Tracer-case.json | bytes 1225 | version R10 | mode source
sources 2 | example fiction
SHA-256 af30396255e04e98b6d1f689c18245abd453c6389ee96507e4b050447292bc84
blank Source submission: En az bir arama ipucu ya da bir aday bağlantısı ekle.
paused requests -> Stop: DURDURULDU | 0 cards
blocked HTTPS: TAMAMLANDI | 5 service errors | 0 cards
reload: results hidden = true
PASS
```

The two complete runs agreed on the four example counts and the exported digest. To reproduce the failure checks, leave the example, switch to Yer / Konum and enter Cambridge. Hold external HTTPS requests before they complete, click Araştır → Durdur and release the held requests. For a separate run, block all external HTTPS requests in DevTools and click Araştır. The application logged service errors for Wikipedia TR, Wikidata, Commons, Openverse and Open-Meteo/GeoNames. Its final log explicitly said five requests failed and that records might still exist. The prominent TAMAMLANDI badge obscures the distinction between a successful search and total provider failure. In the cancellation run zero requests had completed, so preserving existing results on partial cancellation remains unverified. Reload reset the result panel.

### Published Pages observation

The orchestrator independently opened the [deployed Pages application](https://vortexz-dev.github.io/Wolf_Tracer/), switched modes and selected Konak vakası. The rendered case contained three sourced cards. It distinguished the camera date (2006-03-31), Commons upload (2006-10-03) and crop (2009-06-27). This is a built-in sourced case. No fresh external lookup or real-world matching accuracy is inferred from it.

### Product findings and handover

Retain mode-specific fields, explicit user-source labelling, direct evidence export, individual error receipts and separate date roles. Desktop acceptance should require persistence across restart, a degraded summary for all-provider failure, cancellation after at least one successful source and blind labelled retrieval measurements. The deterministic legacy suite passed 42/42 in the prior audit. This evaluation adds browser interaction evidence. External provider availability, real keyed Gemini results, live geographic ranking accuracy and screen-reader behavior remain unverified.

Next after independent approval of this evaluation is **#3 comprehensive ecosystem research**. Milestone #4 must establish a quantitative research baseline with labelled public tasks, candidate ranking, coverage, cost/latency and reproducible receipts. The current example counts are not a substitute for that baseline.
