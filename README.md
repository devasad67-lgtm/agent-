# USA Home Services Connect

Independent home repair information and referral site with a staff portal for campaigns, tracking assignments, inquiries and call reconciliation. The default database seed publishes five service pages and six guides. It creates four inactive network records without campaigns, phone numbers, users or traffic.

## Local setup

Use Node.js 24 and PostgreSQL. Create an empty database and copy .env.example to .env. Set DATABASE_URL and a random RATE_LIMIT_SECRET of at least 32 characters. Generate one with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.

```sh
npm ci
npx prisma generate --config prisma7.config.ts
npm run db:migrate
npm run db:seed
npm run admin:create -- owner@example.com "Site administrator"
npm run dev
```

The admin command prompts for a hidden password, requires at least 14 characters and creates a new account. It refuses duplicate email addresses. Use a unique password and store it in a password manager. Visit http://localhost:3000 and sign in at http://localhost:3000/login. The dashboard is at http://localhost:3000/admin.

## Render deployment

1. Push this repository to a Git provider you control. In Render, choose **New → Blueprint**, connect the repository and inspect the resources in render.yaml. The supplied plan creates a free web service and a free evaluation PostgreSQL database in the same region.
2. Apply the Blueprint. The build runs `npm ci --include=dev && npm run build`. The start command applies migrations, seeds only missing defaults and starts Next.js. Render supplies the internal database URL, the HTTPS origin and a generated rate-limit secret.
3. Check the site's public HTTPS homepage, `/services/appliance-repair`, `/sitemap.xml` and `/api/health`. For a custom domain, attach it in Render and set SITE_URL to its final HTTPS origin before using forms or signing in. Use the canonical host for staff access.
4. To create the initial administrator on the free tier, temporarily allowlist your own public IP on Render PostgreSQL. On a trusted local machine with the same checkout and installed dependencies, set DATABASE_URL for that terminal to the database's **external** URL with TLS enforced. Run `npm run admin:create -- owner@example.com "Site administrator"`, then remove the external allowlist entry and clear the terminal variable. On a paid plan that provides a shell, run the same command from the service shell using the internal URL.
5. Set GA_MEASUREMENT_ID and GOOGLE_SITE_VERIFICATION if available, then redeploy. Review policy text in **Website settings & policies** before opening inquiry collection. Use the [affiliate verification package](verification/README.md) after confirming the public site.

For a persistent production deployment, choose a paid or otherwise durable PostgreSQL plan with backups and a web tier that meets your uptime needs. Render's free web service sleeps after 15 idle minutes and shares a workspace allowance of 750 instance hours per month. Free PostgreSQL has 1 GB, becomes inaccessible after 30 days, and is deleted after a further 14 days unless upgraded. Charges may apply to paid instances or usage beyond included allowances. Review the live plan and any charges before applying paid changes. [Free instance limits](https://render.com/docs/free), [Render pricing](https://render.com/pricing), [Blueprint reference](https://render.com/docs/blueprint-spec).

## Netlify production and Prisma Postgres

Production runs at [USA Home Services Connect](https://usa-home-services-connect.netlify.app/) on Netlify Free. It uses the existing Prisma Postgres database. Link a clean checkout to the existing project and deploy with `netlify deploy --remote --prod`. The Netlify Next.js adapter in `netlify.toml` packages server routes and server actions. Use production-context environment settings for the pooled `DATABASE_URL`, `RATE_LIMIT_SECRET`, and canonical `SITE_URL`. Keep production credentials in host settings and out of all checkout and preview environments.

The **Production health** GitHub workflow checks the canonical public `/api/health` endpoint every ten minutes and on manual dispatch. It requires HTTP 200 and a healthy JSON response. GitHub may delay scheduled jobs and disables schedules in inactive public repositories after 60 days. [GitHub workflow management](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows)

## Prisma Compute rollback environment

Prisma Compute and Prisma Postgres can host the existing Next.js server and database under a Prisma Free workspace. Confirm that the target workspace is on Free before provisioning. Build from a clean checkout without local .env files because Next.js may copy them into the standalone artifact. Set `NEXT_STANDALONE=1` in the deployment shell before building for Compute. The Render build continues to use Next.js's standard output.

Use the Prisma platform CLI for hosting operations. The `prisma7.config.ts` file keeps this project's pinned Prisma ORM CLI and migrations independent of the hosting CLI. Create a database in the Free workspace, apply `npm run db:migrate` and `npm run db:seed` using its direct connection, then configure the service's pooled `DATABASE_URL` and a fresh `RATE_LIMIT_SECRET` as runtime secrets. Once Compute assigns the public hostname, set `SITE_URL` to its HTTPS origin and redeploy so sign-in and public forms use the correct origin. Validate the homepage, `/api/health`, and `/admin` after deployment. [Prisma Compute deployment](https://www.prisma.io/docs/cli/deploy), [Prisma Free plan](https://www.prisma.io/pricing).

From a clean Linux checkout, install the separate Compute toolchain and deploy the existing `usa-home-services-connect` project using the Next.js adapter. The adapter packages the standalone output, including server dependencies and public assets. The application continues to use the PostgreSQL database configured through `DATABASE_URL`.

```sh
npm ci --include=dev
npm install --prefix deploy/prisma
NEXT_STANDALONE=1 npm run build
deploy/prisma/node_modules/.bin/prisma deploy --config deploy/prisma/config.mjs
```

For a prebuilt standalone release extracted with Bun, stage `public/` and `.next/static/` alongside the standalone server. Archive the staged files with GNU tar's `--dereference --hard-dereference` flags so both copies of the Prisma runtime are stored as ordinary files. Smoke-test the packaged release against `/api/health` and `/` after publishing.

The existing production URLs are recorded in the [public URL worksheet](verification/urls.md). For changes to this deployment, use the existing `usa-home-services-connect` project and `homeservices` database.

To create the first permanent administrator, obtain a direct TLS connection URL for `homeservices` from the Prisma Console. In a trusted terminal with this repository checked out, run `npm ci --include=dev` and `npx prisma generate --config prisma7.config.ts`. Set `DATABASE_URL` to the direct URL for that terminal session, then run `npm run admin:create -- owner@example.com "Site administrator"` with your email. Enter a unique password of at least 14 characters at the hidden prompt. Clear `DATABASE_URL` from the terminal and open the [admin dashboard](https://usa-home-services-connect.netlify.app/admin) to sign in.

## Environment

| Variable | Purpose |
|---|---|
| DATABASE_URL | PostgreSQL connection URL. Use the pooled Prisma Postgres URL for Compute, the direct URL for migrations and owner setup, or the internal URL for Render. |
| SITE_URL | Canonical origin, including scheme. Takes precedence over RENDER_EXTERNAL_URL. |
| RENDER_EXTERNAL_URL | Render-provided fallback HTTPS origin. |
| RATE_LIMIT_SECRET | Random secret for keyed rate-limit buckets, at least 32 characters. |
| TRUST_PROXY | Set true only behind an ingress that appends the actual peer to X-Forwarded-For. Leave false for local development. In that mode, unauthenticated rate limits share a bucket. |
| GA_MEASUREMENT_ID | Optional GA4 measurement ID. The browser loads GA after opt-in on public pages. |
| GOOGLE_SITE_VERIFICATION | Optional Search Console HTML-tag verification value. |
| BING_SITE_VERIFICATION | Optional Bing Webmaster Tools HTML-tag verification value. |
| PORT | Render provides this for the web service. |
| TEST_DATABASE_URL | Disposable PostgreSQL database ending in _test, used solely by Playwright. |
| INITIAL_ADMIN_PASSWORD | Optional one-time secret for noninteractive account creation. Remove it after use. |
| NEXT_STANDALONE | Set to 1 when building for a host that consumes Next.js standalone output. |

## Staff workflow

- **Affiliate networks → Campaigns → Tracking numbers → Number assignments.** Copy displayed IDs between records. Record the actual approval, qualification rule, approved source labels, ZIP coverage, time zone, hours, disclosures and creative notes. Activate a number supplied by the network only after verification. ZIP coverage accepts five-digit ZIPs, a three-digit prefix followed by an asterisk, or US for explicitly authorized nationwide campaigns. Use a category assignment for service pages, or create a landing page for a particular campaign and assign a number to that page. Each assignment has a historical start and optional end.
- **Homepage plumbing referrals.** The ZIP checker uses active, approved public assignments for Plumbing, Drain & Sewer, or Water Heaters with the configured number `+18333531750`. Record the approved service category, sources, hours, and ZIP coverage in the staff portal. The checker shows a call link only after a match.
- **Employees → Number assignments → Reports.** Create employee accounts with a unique temporary password delivered securely and a commission in cents. Assign employee-only tracking numbers through number assignments. Reports show permitted campaign links and scope call records, commission totals and CSV data to each employee. An administrator can rotate an employee password by editing the account.
- **Inquiries.** Review new messages and update their status. Referral details remain in the dashboard unless an authorized staff member follows the approved sharing process under the recorded consent.
- **Call reconciliation.** Enter affiliate report rows or verified manual records with their report/reconciliation reference. Distinguish reported, qualified, rejected and paid calls. Qualification snapshots the commission rate, and payment requires a previously qualified employee record. Staff mark payments after the external payment has occurred. USD amounts are stored as integer cents.
- **Traffic attribution.** Website events show clicks or submitted inquiries. UTM labels are visitor-supplied attribution, so reconcile with authorized partner reporting. A click does not by itself prove a call, qualification or revenue. GA and Search Console can be enabled independently.
- **Settings.** Branding, descriptions, legal copy, articles and service content are edited in the portal. Logo and imagery are repository assets.

## Maintenance and troubleshooting

- If migrations fail, confirm the database is reachable from the service and the database user can apply schema migrations. Check `npx prisma migrate status --config prisma7.config.ts`. In production, use `npm run db:migrate` and review any failed migration before resolving it. Run `npm run db:seed` after successful migrations.
- If health is 503, check the database URL, service logs, credentials and database expiration. Health exposes only status. If a POST fails after adding a domain, check SITE_URL and the browser origin. If the image is missing, ensure the matching file in public is committed.
- To deploy on a paid tier with a pre-deploy phase, move migrations and seeding there and use `npm start` as the start command. For schema changes, back up first and use changes compatible with the old and new app versions during rolling deployment.
- Run `npm run db:cleanup` periodically to clear expired sessions and rate-limit buckets. Review customer data retention and approved deletion procedures, enable database backups and test restoration. Concurrent mutations use PostgreSQL transactions, with retry feedback when a conflicting write wins.
- Before launch, have the owner review identity and contact details, privacy disclosures, retention and deletion periods, approved data recipients, applicable consent and referral requirements, service coverage and all partner terms. The editable policies are starting copy. [FTC endorsement guidance](https://www.ftc.gov/business-guidance/resources/ftcs-endorsement-guides-what-people-are-asking)

## Verification

```sh
npm run lint
npm run typecheck
npm run build
npx playwright install chromium
npm test
npm audit --omit=dev
```

Create a separate database ending in _test and put its connection string in TEST_DATABASE_URL in .env.test before running Playwright. Tests seed isolated fixture accounts and traffic and run against a local production server on port 3100. Keep this database separate from production and analytics. Optional PLAYWRIGHT_CHANNEL=msedge uses installed Edge instead of the downloaded browser.

