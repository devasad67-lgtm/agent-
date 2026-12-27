# Resume

1. See README.md for setup, environment values and reproduction steps.
2. Run git status and git log -3 --oneline to confirm the current checkpoint.
3. Production uses the existing `usa-home-services-connect` Prisma Compute project and its `homeservices` Prisma Postgres database. See the [verified URLs](../verification/urls.md).
4. Follow the Prisma deployment instructions in the README when releasing changes. Apply migrations using the hosted database's direct URL and verify `/api/health` and both public forms after deployment. Use an isolated database for local Playwright tests.
5. Create the permanent owner account with the interactive bootstrap command. Review the [delivery checklist](CHECKLIST.md) before collecting affiliate traffic.

