# Wolf Tracer desktop specification and release plan

**Status on 6 December 2026.** This is the architecture and delivery contract. Only the legacy audit has passed review. The scope decision following that audit permits research on public, voluntarily published profile links and public professional activity. §59 applies within that decision. Private-target identification, involuntary cross-account discovery, biometric matching and inferred home/contact dossiers are outside this product. The archived audit describes the earlier scope decision.

## Product and ownership

A Windows x64 user installs one application, enters an optional Gemini key, opens a case, and investigates a public place, project, publication, public event, organization or professional profile. Manual clues and confirmed AI extraction create the same editable case. Users can inspect provenance, compare alternatives, resolve contradictions, save work offline, reopen it and export a report with retrievable citations. Gemini is the primary online reasoning provider. Without credentials the product advertises the available deterministic and open-source functions. No functionality is counted as shipped by this plan.

desktop-builder owns implementation and test evidence. release-reviewer reviews the diff and exact test output against each numbered milestone before work proceeds. A score below 9/10 or any blocker returns that milestone to the builder. Record commit, commands, results, scores, blockers, review resolution, next action and outstanding live tests. Push accepted changes to GitHub, verify the remote commit and contents, then clean only verified reproducible local work. Preserve the legacy commit in history.

## Desktop and research architecture

| Component | Selected design | Acceptance evidence |
| --- | --- | --- |
| Desktop | Tauri 2/Rust host with React, TypeScript and Vite. Use semantic HTML, keyboard shortcuts, native file dialogs, dark translucent panels and an opaque high-contrast fallback. Animations honor system preferences. | Launch without a separately installed developer runtime; navigate every primary action by keyboard, inspect accessible names, check 200% scale, high contrast and reduced motion. |
| Engine | Packaged CPython sidecar with versioned UTF-8 JSON Lines over inherited stdin/stdout. The Rust host owns startup, permission-scoped commands, shutdown and supervision. The local machine currently lacks Rust/Tauri. Install the official toolchain or use Windows CI to produce build evidence. | Negotiate protocol version, run a command, stream ordered events, cancel cooperatively, handle truncated output, timed-out worker and immediate exit. Verify the packaged executable finds its sibling engine with spaces and Turkish letters in the path. |
| Data | SQLite and FTS5 are authoritative for case, clue, run, task lease, provider call, source, evidence, claim, entity, contradiction and revision. Blobs use SHA-256 addressing. Use foreign keys, unique request identifiers and explicit migration transactions. Build vector and spatial indexes as derived, versioned data. Evaluate DuckDB/LanceDB on a measured corpus before adding their distribution weight. | Kill between blob write and transaction commit, recover and retry without duplicate evidence. Online backup and restore must reproduce content hashes, counts and reopened case. Measure lexical vs hybrid retrieval on fixed labels. |
| AI | Gemini gateway selects by declared model capabilities. Typed model output is schema-validated, translated into a bounded plan and verified against allowed registry operations. Source documents are treated as data. Record usage and source references. Keep secrets in the Windows credential store. | Missing/invalid key, unsupported model, quota exhaustion, invalid JSON, cancellation and invalid citations have distinct UI states. A real keyed run with saved redacted receipts gates online acceptance. |
| Distribution | Use the Tauri bundler with target-specific externalBin, pinned Python runtime and licensed engine assets. Include a supported WebView2 installer option. Build EXE and MSI, sign update metadata/artifacts, validate package hash and signature before replacement. | Clean Windows 10 and 11 x64 VMs with neither Python nor .NET installed. Check supported OS builds against pinned WebView2, Rust and sidecar dependencies. Verify install, first launch, upgrade, interrupted download, rejected tampered update, rollback and uninstall. |
| Tooling | Keep desktop project, engine, versioned contracts, provider adapters, tests, fixtures and packaging under separate repository directories. Use Rust, Python and TypeScript unit/integration tests, Playwright for React and WebDriver/UI Automation for the packaged app. Verify native artifacts in Windows CI. | Clean checkout builds, launches and tests from documented commands. A missing provider key is reported as an unverified live integration. |

WPF/.NET was evaluated as a local Windows-only alternative. The selected stack follows milestone 8 and retains the desktop shell portability target. CPython documents application-local embedding. Tauri documents per-target sidecars and the Windows bundler. Embedded runtime, signing, and platform availability need release-level verification. [WPF](https://learn.microsoft.com/en-us/dotnet/desktop/wpf/overview/) · [.NET deployment](https://learn.microsoft.com/en-us/dotnet/core/deploying/) · [Windows support](https://learn.microsoft.com/en-us/dotnet/core/install/windows) · [Python on Windows](https://docs.python.org/3/using/windows.html) · [Tauri sidecars](https://v2.tauri.app/develop/sidecar/) · [Tauri installers](https://v2.tauri.app/distribute/windows-installer/) · [SQLite FTS5](https://www.sqlite.org/fts5.html) · [Gemini structured output](https://ai.google.dev/gemini-api/docs/structured-output) · [Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing)

### Data flow and boundaries

Each command has protocol version, case ID, request ID, operation and typed payload. Responses include sequence number, status and structured result/error. Start a run from a frozen clue revision. Persist the dependency graph and budget before dispatch. Lease tasks transactionally. Isolate executable plugins by process and declared access. A failed adapter returns a typed incident containing rate limit, timeout, approval, unavailable or blocked status. Backoff honors provider limits. Resumed runs reuse completed request keys. Closing a case flushes the journal, releases the worker and preserves partial evidence.

Store source URL, publisher, time of retrieval, capture time, content digest, extractor version, original excerpt and source-root link. Each claim references evidence IDs with opposition or support. Distinct URLs from one publisher or mirrored record can share one origin. Ranking exposes matched, missing and conflicting clues. Confidence and coverage have separate fields. The analyst cites immutable evidence IDs and leaves unsupported claims unresolved. Exported reports include the run budget, missing sources and observation date.

## Ecosystem capability decisions

This preliminary matrix informs milestone 3. The dedicated milestone 3 deliverable remains pending and requires a per-capability license, Windows compatibility, throughput/latency, cost, reliability and maintenance assessment with evidence and independent approval. The assessments below are proposed integration decisions and workload estimates. Prices, API entitlement, redistribution terms and live coverage must be rechecked per pinned provider before packaging. All adapters run behind typed contracts with timeout, cache policy, attribution, cost/limits, pagination, health and recorded test fixture. High effort denotes new parsing, native redistribution or high-volume data. Low effort denotes bounded metadata queries. Availability remains unverified until a live contract runs.

| Sources and capability | Method / value | Cost, rights, reliability and likely maintenance |
| --- | --- | --- |
| [Maltego](https://docs.maltego.com/), [SpiderFoot](https://github.com/smicallef/spiderfoot), [Recon-ng](https://github.com/lanmaster53/recon-ng), [OSINT Framework](https://github.com/lockfale/OSINT-Framework) | Study transforms, manifests and source taxonomy; implement native read-only evidence-producing plugins. | Medium effort. Third-party modules vary by key, license and availability. Avoid inheriting a whole toolchain. |
| [OpenRefine](https://openrefine.org/docs/manual/reconciling), [Aleph](https://docs.aleph.occrp.org/) | Native entity reconciliation, candidate review and evidence relationships. | Medium effort. Model namesakes explicitly and benchmark false merges. Dataset access and redistribution must be checked separately. |
| [Hunchly](https://www.hunch.ly/), [Bellingcat](https://www.bellingcat.com/resources/) | Capture provenance, timestamp and verification procedures in the evidence model. | Medium effort. Commercial software and published methodology are references. Captures must retain source terms and timestamp uncertainty. |
| [QGIS](https://www.qgis.org/license/), [Google Earth](https://www.google.com/earth/about/versions/), [MapLibre](https://maplibre.org/maplibre-gl-js/docs/) | Interoperate using GeoJSON, KML and GPX. Evaluate local map rendering against accessibility, offline tiles and GPU memory. | High effort. Avoid bundling QGIS until GPL distribution has been evaluated. Base map licensing and imagery rights are distinct from renderer licensing. |
| [Overpass Turbo](https://overpass-turbo.eu/), [OpenStreetMap](https://www.openstreetmap.org/copyright), [GeoNames](https://www.geonames.org/export/web-services.html), [Nominatim](https://operations.osmfoundation.org/policies/nominatim/), [Mapillary](https://www.mapillary.com/developer) | Queries against licensed geographic datasets, reverse/forward geocoding, street imagery and attribution. | Medium/high. Respect shared endpoint limits and caches. OSM attribution and ODbL apply to source data. Use an appropriate dedicated service for bulk workloads. |
| [Internet Archive](https://archive.org/developers/), [Common Crawl](https://index.commoncrawl.org/) | Look up an indexed historical capture and link back to it. | Medium. Index gaps and excluded pages are expected. Use range reads and bounded downloads. Original source rights persist. |
| [Wikidata](https://www.wikidata.org/wiki/Wikidata:Data_access), [GDELT](https://www.gdeltproject.org/), [Crossref](https://api.crossref.org/swagger-ui/index.html) | Entity, news chronology and publication discovery. Prefer stable record IDs, query cursor and independent supporting sources. | Low/medium. Endpoint limits, stale observations and ambiguous names require retries, versioned fixtures and uncertainty. |
| [OpenCorporates](https://api.opencorporates.com/documentation/API-Reference) | Registered-company lookup with jurisdiction, number and original registry reference. | Medium. Gate by credential and licensed use. Distinguish registry match and current operating status. |
| [crt.sh](https://github.com/crtsh), [Censys](https://docs.censys.com/), [Shodan](https://developer.shodan.io/api) | Evaluate public certificate-history context for a supplied public organization domain. General internet-exposure enumeration is outside this product. | Passive certificates can be stale. Account or commercial access varies. Never interpret a certificate as proof of organizational ownership. |
| [ExifTool](https://github.com/exiftool/exiftool), [Tesseract](https://github.com/tesseract-ocr/tesseract) | Local metadata and OCR from supplied media. Record source page, bounding box, language and tool version. | Medium. Bundle licensed engines/language data with notices. Bound CPU, memory, processing duration and temporary storage for corrupted media. |

Federated search compares official/approved services by locale, billing, pagination and entitlement before marking them operational. The candidate registry includes Gemini Search, Brave, Bing-related services, Yandex, Mojeek, SearXNG, Exa, Tavily, Serper, SerpAPI and compatible regional/academic providers. Use recorded contracts, then live tests for result quality. Social adapters differentiate authenticated API, public endpoint, indexed public page and blocked surfaces. No-results, missing entitlement and unavailable API remain distinct.

## Acceptance fixtures and operating budget

- **Public place.** Resolve two public landmarks around Forum İstanbul, query a POI category, present both straight-line distances and measured travel-time evidence when available. Compare candidate rank and false exclusions with an independently labelled second city. Capture a date for listings that can change.
- **Publications and provenance.** Import an original DOI, a mirrored article and a contradictory secondary date. Rerun and export; one origin remains distinct from its copy, chronology preserves date semantics, and every claim opens its source.
- **Public profiles.** Two consenting volunteer profiles share a name. Compare voluntarily listed work and professional links, preserve separate candidates and show the evidence for each affiliation. No merging by handle equality. The subject can demonstrate control of a declared account by challenge. Turkish and non-Latin normalization preserve originals. Use synthetic fixtures and consented ground truth for identity-confidence and false-merge metrics.
- **Providers.** Exercise query success, HTTP 429 with Retry-After, cache re-use, malformed data, offline start, provider disabled, delayed cancellation and concurrent duplicate jobs. A live credentialed probe and date accompany each externally verified provider.
- **Performance.** Record cold/warm launch, peak RSS, p95 search/event latency, ingest throughput, package size and API consumption on a documented x64 Windows reference host. Set regression thresholds after collecting baseline. Depth presets limit calls, elapsed time and cost. Verify the budget at every expansion and expose actual consumption.
- **Accessibility.** Keyboard-only creation through export, visible focus, system high contrast, screen-reader announcement for asynchronous completion, reduced motion and Turkish text at 200% scale.
- **Distribution.** Persist an existing case through upgrade, restore from backup, run offline, recover a killed worker, verify every signed artifact, and uninstall on two eligible clean Windows versions. Record OS build, installer digest, release URL and exported test output.

## Chapter traceability

| Directive | Planned owner | Acceptance anchor |
| --- | --- | --- |
| §01–§06 | Foundation and release | Independent roles, legacy comparison, desktop launch and package checks above. |
| §07–§09 | Investigation engine | Both input paths yield identical validated schema for equivalent clues; inspect, edit and route a mixed-category case. |
| §10–§15 | Provider engine | Public profiles, geographic, social, web, federated and multilingual query results carry adapter receipts and source citations. |
| §16–§18 | Integrations | Matrix above; install/disable/remove a versioned sample plugin, simulate failure and isolate the remaining providers. |
| §19–§22 | Agent/task engine | Agent stages exchange validated records; run a branching DAG, interrupt, resume, counter a hypothesis and stop at budget. |
| §23–§28 | Specialist adapters | Open data, user-provided image/document, passive public-domain history, companies and historical news have golden fixtures and live verification statuses. |
| §29–§32 | Data | Claim provenance, alternate candidate, graph edge and versioned case memory survive reopening and export. |
| §33–§38 | Workspace | Live command center, depth modes, cited analyst, results panels, case lifecycle and offline store complete a case round trip. |
| §39–§41 | Integrations | Provider Manager distinguishes valid key, quota exhaustion, disabled adapter and unavailable service; Gemini first-run records a real citation. |
| §42–§46 | Desktop | Accessibility, native integrations, benchmarks, crash recovery and exported evidence pass the scenario suite. |
| §47–§49 | Distribution | Reproducible CI packages, signed updates and two clean installer runs. |
| §50–§53 | Quality | Independent benchmark labels and blind evaluation, reviewer score, ordered roadmap and remediation history. |
| §54–§57 | Release | Repository structure, handover, engineering gates and all release acceptance records. |
| §59 | Public professional research | Confirmed public profile links, voluntarily published professional information, namesake separation, explicit evidence and optional account verification per current scope. |
| §60 | Final product | All applicable phase gates pass; publish exact installer digests, test receipts and release notes. |

The supplied directive skips chapter 58. The ordered list below preserves all 90 milestone numbers. Milestone plans identify the phase acceptance evidence. Planned items do not count as completed implementations.

## Ordered roadmap

### Phase A — FOUNDATION

Acceptance gate — Baseline and architecture contract, then clean desktop launch, worker handshake, storage migration and shutdown.

1. Existing repository audit.
2. Existing application evaluation.
3. Comprehensive OSINT ecosystem research.
4. Existing research quality baseline.
5. Final product specification.
6. Desktop architecture design.
7. Repository restructuring.
8. Tauri desktop foundation.
9. Python research engine foundation.
10. Local storage architecture.
11. Desktop engine lifecycle management.

### Phase B — CORE INTELLIGENCE ENGINE

Acceptance gate — Create the same case from both input modes, run a bounded provider plan and persist evidence with complete provenance.

12. Unified investigation schemas.
13. Manual investigation mode.
14. AI natural language investigation mode.
15. Automatic investigation routing.
16. Gemini model gateway.
17. AI intent extraction.
18. Research planning engine.
19. Research task graph.
20. Background execution engine.
21. Dynamic provider registry.
22. Intelligent query generation.
23. Federated search engine.
24. Content extraction system.
25. Evidence normalization.

### Phase C — RESEARCH CAPABILITIES

Acceptance gate — Run independent fixtures for each module; identify actual external service status and rank coverage against labelled data.

26. People Intelligence.
27. Social Intelligence.
28. Advanced GEOINT.
29. Web Intelligence.
30. Corporate Intelligence.
31. Domain Intelligence.
32. Historical Intelligence.
33. Media Intelligence.
34. Academic Intelligence.
35. Image Intelligence.
36. Document Intelligence.
37. Open data integrations.
38. Specialized research providers.

### Phase D — ADVANCED AI RESEARCH

Acceptance gate — Run branched, interrupted and contradictory investigations; compare ranking and false merges against a deterministic baseline.

39. Multi-agent orchestration.
40. Hypothesis management.
41. Adaptive research.
42. Recursive deep research.
43. Evidence correlation.
44. Candidate ranking.
45. Contradiction detection.
46. Research verification.
47. Independent research critic.
48. Research expansion.
49. Investigation memory.
50. Semantic knowledge base.

### Phase E — PROFESSIONAL WORKSPACE

Acceptance gate — Complete a keyboard-only case lifecycle and export backed claims with independent source links.

51. Real-time investigation command center.
52. Evidence explorer.
53. Candidate comparison.
54. Interactive maps.
55. Intelligence graph.
56. Investigation timeline.
57. AI Analyst.
58. Case management.
59. Provider Manager.
60. Plugin Manager.
61. Reporting system.
62. Export system.

### Phase F — DESKTOP PRODUCT ENGINEERING

Acceptance gate — Verify backup, recovery, accessibility/performance budgets, signed update and installer on clean reference hosts.

63. Native desktop integrations.
64. Application lifecycle reliability.
65. Local storage optimization.
66. Application performance optimization.
67. Research-engine performance optimization.
68. Configuration management.
69. Crash recovery.
70. Backup and restoration.
71. Application update system.
72. Windows packaging.
73. Installer generation.
74. GitHub Actions.
75. Release engineering.

### Phase G — FINAL PRODUCT VALIDATION

Acceptance gate — Independent reviewer witnesses CI output, live provider checks as applicable, clean-install evidence and accepted release artifacts.

76. Unit test expansion.
77. Provider integration testing.
78. End-to-end testing.
79. Research quality benchmarking.
80. Performance benchmarking.
81. Reliability testing.
82. Independent architecture audit.
83. Independent research quality audit.
84. Independent UI/UX audit.
85. Final product refinement.
86. Installer validation.
87. Clean Windows installation test.
88. Release candidate validation.
89. Final documentation.
90. Production release.

## Handover

The accepted baseline audit (#1) is on desktop/baseline-audit. Next milestone: **#2 existing application evaluation**. Exercise the legacy application's normal UI entry points, spanning all four modes, cancellation and export. Record environment, inputs, UI observations, output artifacts, offline/live status and scope limitations. Submit independent evidence and pass review before #3.

| Milestone | State | Evidence required before approval |
| --- | --- | --- |
| #2 Existing application evaluation | Next, pending | Observed application flows and real outputs, plus independent review. |
| #3 Comprehensive OSINT ecosystem research | Pending; matrix above is preliminary | Per-capability source, license, access/cost, compatibility, workload/performance, reliability and maintenance evidence. |
| #4 Existing research quality baseline | Pending | Labelled public scenarios, pinned inputs, candidate counts, top-k retrieval accuracy, citation coverage, request count, latency and reproducible raw outputs. Record live vs fixture and retain failures. |
| #5 Final product specification | Pending | Independently reviewed scenario-to-requirement contract and unresolved edge cases. |
| #6 Desktop architecture design | Pending | Independently reviewed Tauri/Python integration, interface contracts, failure boundaries, packaging and dependency spike evidence. |

#7 repository restructuring and #8 Tauri desktop foundation begin only after preceding gates. Each individual milestone requires 9/10 or better and no blocker. No product code has shipped under this design. The local Rust/Tauri build toolchain, external provider credentials, production signing material and clean VM test results need verification. Treat the scope decision at the top of this document as current.
