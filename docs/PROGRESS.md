# Progress

- Built the public site, service catalog, original guides, inquiry intake and optional consent-based analytics.
- Built the admin and employee portals, routing gates, assignment history, call reconciliation and scoped exports.
- Added PostgreSQL migrations, idempotent seed, admin bootstrap, Render Blueprint, launch documentation and affiliate review materials.
- Verified clean dependency installation, the production build, TypeScript, lint, PostgreSQL migration and initial administrator command in local environments.
- Passed five Playwright checks covering public navigation and SEO routes, mobile inquiry intake, campaign approvals and number history, employee permissions and scoped CSV exports, and rate limiting.
- Validated render.yaml against Render's published schema. The dependency audit reported zero known vulnerabilities.
- Git checkpoint 093ed2e records the initial public site and staff portal. Checkpoint 33d56f8 adds migrations, deployment configuration and affiliate materials.
- Deployed the public site and PostgreSQL database on Prisma's Free plan. Applied the migration and seed, verified public HTTPS and database health, and signed in to the hosted dashboard with a temporary test administrator.
- On December 27, 2026, redeployed the existing service as version `cpv_urkfl7909cddasl36wshuidt` to avoid reusing PostgreSQL connections after Compute suspension. The production database schema is current. Both inquiry forms wrote to PostgreSQL and appeared in the authenticated dashboard. Temporary verification records were removed. Production has no active affiliate campaigns, affiliate networks or permanent administrator.
- GA4 measurement, genuine traffic evidence and eligible live calls remain external verification steps.

