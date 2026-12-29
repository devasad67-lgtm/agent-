# USA Home Services Connect SEO upgrade

## Baseline · December 29, 2026

- Git checkpoint `checkpoint/pre-indexing-upgrade` identifies `ef7e155`. The live deployment was Prisma Compute’s production `main` service, version `cpv_fpbtkolotwb27hrs8ke5z05q`. The seven baseline Playwright tests passed against an isolated database.
- All 21 sitemap URLs returned 200 and carried `X-Robots-Tag: noindex`. The homepage, plumbing service, sample article, sitemap, and robots file also returned the header on direct GETs. A missing URL returned 404. The crawl found 26 unique same-origin link targets and no broken targets.
- The baseline plumbing, drain/sewer, and water heater pages contained 125–129 words in the main content area, including calls to action. The production homepage exposed zero phone links and the database held no active approved plumbing campaigns or active assignments for the supplied number.
- The original code set robots restrictions on staff routes and had no global public noindex header. Prisma adds the observed header outside the app response on the generated hostname. A public `index` tag cannot override an HTTP `noindex`. [Google robots directives](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag)

## Hosting and verification

Netlify Free is configured as the replacement-host candidate. It supports Next.js App Router, server actions, route handlers, and commercial sites. Its managed production hostname requires no domain purchase. Monthly credits limit the free service. An authorized Free workspace and production deployment are required to verify the hostname and its response headers. Keep the Prisma Postgres database, configure its existing pooled URL as a Netlify function secret, and set `SITE_URL` to the production hostname. Set the existing rate-limit secret through the host’s secret store. Disable preview access to production data and configure `SITE_INDEXING_DISABLED=1` for other preview hosts. [Netlify Next.js adapter](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/) · [Netlify Free commercial use](https://www.netlify.com/solutions/web-applications/) · [Production and preview URLs](https://docs.netlify.com/deploy/deploy-overview/)

Before changing the canonical hostname or redirecting the Prisma URL, verify GET headers, the sitemap, the health endpoint, anonymous admin redirection, and the ZIP checker on the candidate. Use the existing database without running migrations for this release. The repository currently includes no new migration.

## U.S. search intent and page mapping

| U.S. search intent | Page | Focus |
|---|---|---|
| Plumbing repair help, find a plumber | `/`, `/services/plumbing` | Referral entry and repair symptom guide |
| Emergency plumber, urgent plumbing help | `/blog/emergency-plumbing` | Containment and urgent call preparation |
| Burst pipe repair, frozen pipes | `/blog/burst-frozen-pipes` | Frozen supply lines and safe escalation |
| Drain cleaning, clogged drain | `/services/drain-sewer` | Diagnose isolated versus shared drainage |
| Sewer line backup | `/blog/sewer-line-backup` | Multiple backups and utility reporting |
| Running toilet, toilet repair | `/blog/toilet-keeps-running` | Refilling, external leaks, and next steps |
| Hidden water leak, leak detection | `/blog/leak-detection` | Moisture patterns and inspection questions |
| Water heater repair, no hot water | `/services/water-heaters` | Hot-water symptoms and repair decisions |
| Water heater replacement | `/blog/water-heater-replacement` | Capacity and installation scope |
| Low water pressure | `/blog/low-water-pressure` | Fixture versus whole-house diagnosis |
| Kitchen sink drainage | `/blog/kitchen-sink-drainage` | Kitchen drain and disposal symptoms |
| Bathroom plumbing | `/blog/bathroom-plumbing` | Toilet, shower, and sink troubleshooting |
| Plumbing repair estimates | `/blog/plumbing-repair-estimates` | Written scope, fees, and comparisons |

The initial opportunities use national repair intent. Published U.S. keyword research identifies emergency plumbing, leak detection, clogged drains, and water heater replacement as distinct queries. Angi’s estimate pages demonstrate competing pages organized by urgency, scope, and cost. These sources inform intent, without establishing first-party volume or ranking potential. ZIP-level demand, competition, and payout prioritization requires verified campaign coverage, payout terms, and location data. [U.S. keyword research](https://www.mbadv.agency/resources/plumbing-keywords) · [Angi repair estimates](https://www.angi.com/articles/plumber-cost.htm) · [Angi emergency estimate page](https://www.angi.com/articles/emergency-plumber-cost.htm)

## Analytics and reporting

| Metric | Authorized data and definition |
|---|---|
| U.S. organic impressions, clicks, queries, landing pages | Google Search Console Performance report with country set to United States. Use the same date range and report page dimensions separately from query dimensions. |
| Indexed pages | Search Console Page Indexing and URL Inspection. Use sitemap inclusion and inspection results together. |
| Landing-page conversion rate | GA4 sessions grouped by landing page. Divide sessions with `call_click` or `inquiry_submit` by landing-page sessions. Label this an opt-in analytics view. |
| ZIP funnel | GA4 events `zip_check`, `zip_eligible`, and `zip_unavailable`. Event properties use the service category. |
| Call clicks and inquiries | GA4 consented events and staff portal operational attribution. Preserve their separate denominators and treat click counts as intent. |
| Verified calls, qualified calls, affiliate revenue | Reconcile partner records to the existing staff call-report workflow. Use partner report references, call states, and approved revenue. |

Configure `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION`, and `GA_MEASUREMENT_ID` with the owner’s properties. Add the canonical sitemap and request inspection only after the public GET headers permit indexing. The current deployment has no configured verification or measurement IDs.
