# USA Home Services Connect SEO upgrade

## Baseline · December 29, 2026

- Git checkpoint `checkpoint/pre-indexing-upgrade` identifies `ef7e155`. The live deployment was Prisma Compute’s production `main` service, version `cpv_fpbtkolotwb27hrs8ke5z05q`. The seven baseline Playwright tests passed against an isolated database.
- All 21 sitemap URLs returned 200 and carried `X-Robots-Tag: noindex`. The homepage, plumbing service, sample article, sitemap, and robots file also returned the header on direct GETs. A missing URL returned 404. The crawl found 26 unique same-origin link targets and no broken targets.
- The baseline plumbing, drain/sewer, and water heater pages contained 125–129 words in the main content area, including calls to action. The production homepage exposed zero phone links and the database held no active approved plumbing campaigns or active assignments for the supplied number.
- The original code set robots restrictions on staff routes and had no global public noindex header. Prisma adds the observed header outside the app response on the generated hostname. A public `index` tag cannot override an HTTP `noindex`. [Google robots directives](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag)

## Live verification · December 29, 2026

Release `b0a6738` is live on the existing Prisma Compute service as `cpv_s920v955gcd9m851cr1whgsz`. No production migration or database move was required.

| Check | Before | After |
|---|---:|---:|
| Sitemap URLs returning HTTP 200 | 21/21 | 29/29 |
| Same-origin link targets with no 4xx, 5xx, or redirects | 26/26 | 34/34 |
| Sitemap pages with one H1 and a self-canonical | 21/21 | 29/29 |
| Unique titles and descriptions | 21/21 each | 29/29 each |
| Open Graph and Twitter metadata | 21/21 | 29/29 |
| Public GETs carrying `X-Robots-Tag: noindex` | 21/21 | 29/29 |
| HTML language | `en` | `en-US` |
| Main-content words on plumbing, drain/sewer, water heaters | 129, 126, 125 | 384, 331, 313 |

The crawl found zero orphan sitemap URLs and zero displayed images missing an alt attribute or rendered dimensions. A missing route returned 404 both times. The homepage and service/article requests still receive Prisma’s `noindex` header. The unchanged application origin behavior was verified by the public Next.js test response, which contains no app-level `X-Robots-Tag`. Staff routes now explicitly return `noindex, nofollow`, and anonymous requests to `/admin` returned HTTP 307 to `/login`.

The production health route returned HTTP 200 with `{"status":"ok"}`. Live browser checks passed at 320, 390, 768, and 1440 pixels. ZIP 10001 reported an unconfirmed referral and exposed no telephone link. Eight isolated Playwright tests passed, including invalid ZIP, inactive campaign, authorized phone display, and a simulated click that prevented dialing. Lint, type checking, and Windows and Linux production builds passed. The production dependency audit identified zero known vulnerabilities. [Passing production health workflow](https://github.com/devasad67-lgtm/agent-/actions/runs/52542538521)

The existing GitHub Actions 10-minute schedule remained configured. The API showed successful manual probes and zero completed scheduled runs at verification time.

### Lighthouse comparison

Lighthouse 13.9.1 against the public homepage over HTTPS. Each table row represents one lab run on the same workstation. The supplied PageSpeed Insights baseline is a separate run. The Lighthouse crawlability audit failed in every run because of the production response header.

| Run | Performance | Accessibility | Best Practices | SEO | LCP | FCP | TBT | CLS |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Mobile before | 75 | 100 | 100 | 69 | 1.6 s | 0.8 s | 1,220 ms | 0 |
| Mobile after | 86 | 100 | 100 | 69 | 1.2 s | 1.2 s | 510 ms | 0 |
| Desktop before | 98 | 100 | 100 | 69 | 0.4 s | 0.3 s | 100 ms | 0 |
| Desktop after | 99 | 100 | 100 | 69 | 0.4 s | 0.3 s | 0 ms | 0 |

Real-user Core Web Vitals, including INP, remain unverified.

## Hosting and verification

Netlify Free was selected because it supports Next.js App Router, server actions, route handlers, and commercial sites. Its managed production hostname requires no domain purchase. Monthly credits limit the free service. Keep the Prisma Postgres database and store its pooled URL, the rate-limit secret, and the canonical `SITE_URL` in production-context environment settings. Keep production credentials out of preview environments and configure `SITE_INDEXING_DISABLED=1` for other preview hosts. [Netlify Next.js adapter](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/) · [Netlify Free commercial use](https://www.netlify.com/solutions/web-applications/) · [Production and preview URLs](https://docs.netlify.com/deploy/deploy-overview/)

Netlify authorization was pending when the original Prisma release was verified. See the cutover below for the current production status.

## Netlify cutover · December 29, 2026

Production is [USA Home Services Connect](https://usa-home-services-connect.netlify.app/), deployed from Git `8d5c32e` on Netlify Free using the same Prisma Postgres database. The site did not require a database migration. The [production deploy](https://app.netlify.com/projects/usa-home-services-connect/deploys/6b33cd6a2add78dfd01bb0d5) packages the Next.js server routes using the explicit Netlify adapter. The project’s initial private visibility and the first build’s missing server adapter were corrected before cutover.

- All 29 public sitemap pages returned HTTP 200 without a noindex directive on Netlify. Each used the Netlify canonical host. The crawl found 34 internal link targets and no broken links. The server returned a real 404 for an unknown page.
- HTTP redirects to HTTPS. The Netlify main branch alias redirects to the canonical site and preserves UTM parameters. The immutable deploy URL and the legacy Prisma host return noindex. Anonymous access to the staff dashboard redirects to login, and staff routes carry noindex.
- Browser checks passed at 320, 390, 768, and 1440 pixels. Lint, type checking, the production build, and eight isolated play-throughs passed. The call CTA was exercised with a test fixture and without dialing.
- The Lead Smart network record is inactive and has zero plumbing campaigns. There is no active assignment for +1 (833) 353-1750. The ZIP checker remains visible and the number stays unavailable until a qualifying assignment is verified.
- Production has no Google Search Console, Bing Webmaster Tools, or GA4 verification or measurement IDs. Search engine submission, indexing requests, genuine-visitor analytics, and affiliate revenue data remain unverified. The [organic acquisition plan](organic-acquisition.md) contains the U.S. intent map, UTM destinations, and the 1,000-visitor objective.

Fresh public Lighthouse 13.9.1 lab results

| Host and device | Performance | Accessibility | Best Practices | SEO | LCP | TBT | CLS |
|---|---:|---:|---:|---:|---:|---:|---:|
| Prisma mobile before cutover | 86 | 100 | 100 | 69 | 1.2 s | 510 ms | 0 |
| Netlify mobile | 96 | 100 | 100 | 100 | 1.6 s | 180 ms | 0.003 |
| Prisma desktop before cutover | 99 | 100 | 100 | 69 | 0.4 s | 0 ms | 0 |
| Netlify desktop | 98 | 100 | 100 | 100 | 0.6 s | 10 ms | 0 |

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
