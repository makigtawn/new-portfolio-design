# CI database lifecycle and prerendering

## Root cause

The failed GitHub Actions run at commit `9484a1b` migrated the ephemeral PostgreSQL database but never seeded it. The persistence suite also deletes `SiteDocument` before each test, and its final upload test leaves the table empty. Adding a seed step only before tests would not make build-time content reliable.

Next.js prerenders `/_global-error` even though normal portfolio pages are dynamic. Its shared not-found component previously loaded PostgreSQL content to render the footer. An empty, correctly configured database therefore raised `No portfolio content in PostgreSQL` while building the error document. The catch handled only missing database configuration, not missing content.

## Corrected workflow

GitHub creates the PostgreSQL 16 service and waits for its `pg_isready` health check before executing job steps. This is a runner-hosted job, not a container job: `127.0.0.1:55439` is the mapped service address. Both database environment variables point to that dedicated ephemeral `theme_test` database for the entire job. No production secrets or persisted database volumes are used.

The job now runs:

1. Checkout and Node.js 22 setup.
2. `npm ci`.
3. `npm run db:generate`.
4. `npm run db:migrate` (Prisma `migrate deploy`).
5. `npm run db:seed`.
6. Formatting, lint, typecheck and unit/integration tests.
7. `npm run db:seed` again because tests can leave the database empty.
8. `npm run build`.
9. Chromium/system dependency installation and production Playwright tests.

Every command is a normal failing workflow step: no ignored failures, resets, `db push`, or arbitrary readiness sleeps.

The existing seed script is unchanged. It imports the checked-in fixture into the singleton `site` document, initializes both draft and publication, and creates history transactionally. Repeated ordinary runs preserve existing content and do not add revisions or audit entries. CI never uses the explicit replacement option. The new integration test runs the actual script repeatedly and verifies schema-valid content, preserved owner edits and unchanged history counts.

The shared not-found boundary now renders its recovery links without querying content or rendering the database-backed footer. `global-error.tsx` remains self-contained. Normal runtime content loading still requires PostgreSQL publication and throws its actionable error; no JSON fallback or fake content was added.

## Verification

Verified locally on 2026-12-10:

- Read the failing hosted run `48522735905` at commit `9484a1b` and reproduced its exact `/_global-error` exception with a newly migrated, empty PostgreSQL 16 database.
- After removing the boundary's database dependency, the same empty-database build passed. The normal runtime loader remains unchanged.
- Ran a clean checkout without `.env` or `.next`, Node.js 22.23.4, a separate fresh PostgreSQL 16 container, and the workflow's commands from `npm ci` through `npm run build`. Generation, all three migrations, both seed steps, formatting, lint, typecheck, all 56 tests and the production build passed.
- Queried the post-build singleton: both draft and published snapshots contained six projects.
- All 35 production Chromium tests passed against the clean Node 22 build and isolated database (49.0 seconds).
- Parsed the workflow YAML and verified service mapping, shared database URLs and command ordering.

The local host is Fedora rather than GitHub's Ubuntu 24.04; temporary database ports differed to avoid existing services. Chromium installation uses Playwright's Ubuntu fallback locally; GitHub installs system dependencies with `--with-deps`. The patched hosted workflow still needs to run after these changes are pushed. No production database was accessed or modified.
