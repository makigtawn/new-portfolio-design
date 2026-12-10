# PostgreSQL runtime and environment repair

Verified locally on 2026-12-10. PostgreSQL is the sole runtime content source; content/site.json is a bootstrap/import fixture, not a fallback publication.

## Diagnosis

The reported stack is from a process where Prisma could not resolve DATABASE_URL. At investigation time the project-root .env contained the existing host connection (127.0.0.1:55435/portfolio); no .env.local or mode-specific override existed. The ordinary shell did not export DATABASE_URL. That is normal for Next.js, which loads .env files, but plain Node database scripts previously did not load them.

Prisma was instantiated eagerly on module import and retained globally during development. The existing development log contained the exact reported initialization error even though the application-level environment guard had passed. After replacing eager initialization with a lazy client and explicit datasource URL, that same running development server rendered successfully without restarting. This supports a stale retained Prisma instance as the local cause: application environment loading had advanced while the older engine configuration remained invalid. Plain Node scripts independently lacked environment loading. No remote deployment environment was changed or verified.

The root layout, metadata, viewport, header and page each loaded content independently. Those repeated reads amplified initialization failures. The existing app/error.tsx boundary did not catch failures in the root layout itself.

## Changes

- src/lib/database-config.ts validates server-only PostgreSQL configuration and logs a sanitized missing/invalid-config diagnostic once per process. No credentials appear in messages.
- src/lib/db.ts creates Prisma lazily, passes the validated datasource URL explicitly, and reuses the process singleton across hot reloads. No client or query is created for absent configuration.
- src/lib/content/load.ts uses React request-scoped cache for database reads. Calls within one server render share a read; there is no persistent cross-request cache to delay published updates.
- src/lib/content/database.ts reads the unique site document. Existing draft/publish/revision behavior remains intact.
- proxy.ts returns a no-store 503 page/API response when configuration is absent or invalid, before rendering or querying. Static Next assets remain accessible. Existing admin authentication still applies when configured.
- app/global-error.tsx covers root-layout failures such as an unreachable configured database. It shows an explicit unavailable state, never misleading empty or old content.
- scripts/load-env.mjs uses @next/env and the repository root for the same environment loading rules as Next.js. Seed, backup, restore and launch checks load it. scripts/prisma.mjs provides npm run db:validate, db:generate and db:migrate with the same environment.
- .env.example contains a placeholder, not real credentials. Local .env remains ignored. DATABASE_URL never uses a NEXT_PUBLIC prefix or next.config env injection.
- Public pages, sitemap and generated social image read runtime content. New projects and publication do not require rebuilding.

## Environment setup

Next.js loads process environment first, then the applicable .env.production.local or .env.development.local, .env.local, mode-specific file, and .env. An explicitly empty process value also overrides files: remove an unintended empty DATABASE_URL from your shell/service configuration. Restart the server after changing connection settings.

For local host-run Next.js, use the existing database service's host mapping (currently 127.0.0.1:55435). Within a Compose network, use the database service hostname postgres and container port 5432, with the actual configured credentials. Do not copy a host localhost URL into an app container.

For deployment, set DATABASE_URL in the hosting platform's server runtime secrets, including preview environments where used. Local ignored files are not deployed automatically. Configure the same variable for migrations/scripts. Use NODE_ENV=production for scripts that should load production-specific files. Use npm run db:validate and npm run db:generate; npm run db:migrate only when applying intended migrations. No migration/reset was required for this repair.

Missing configuration deliberately does not fall back to the seed JSON: it could show obsolete projects and violate the selected PostgreSQL-only architecture. PostgreSQL availability is required for content. Configuration errors yield 503; actual connection errors reach the server log and root error boundary.

## Verification

- Prisma 6.19.3 schema validation and client generation passed.
- Read-only actual database check: connected successfully, six projects matched the imported source using structural comparison, two older snapshots remained archived.
- 53 unit/integration tests passed, including real isolated PostgreSQL getDatabaseContent/getPublishedSiteContent/save/publish/media operations and missing/invalid configuration checks.
- 35 Chromium tests passed against a production server with PostgreSQL, including editing all six projects, reload persistence, publication to every public project page, stale-save protection, uploads and theme workflows.
- Final build also passed with DATABASE_URL explicitly empty. The custom not-found component now renders an unavailable state during global-error prerendering instead of failing the build.
- Production missing-config browser probe: HTTP 503, correct diagnostic page, API 503, one warning across repeated requests, no PrismaClientInitializationError.
- TypeScript and ESLint passed; production Webpack build passed. Default Turbopack remains subject to the previously observed environment worker-bind restriction.
- Existing development server: homepage, /work/strata and /admin/login returned HTTP 200 in Chromium. No new Prisma initialization errors or browser page errors were recorded during those requests. A separate dev-server probe correctly refused to start because this server already owned the development lock; the existing server was tested instead.

No database data was deleted, reset or replaced during this repair. The preceding authorized PostgreSQL activation preserved the old draft/publication as revisions and imported the current six projects.

Final regression rerun after the error-document fix: all 35 Chromium tests passed (53.7 seconds). Hosted deployment remains unverified; runtime environment secrets must be configured on that host.

Final configured production probe: HTTP 200 for the published homepage and admin login using the real local .env, with no PrismaClientInitializationError. This was the same build produced with an empty DATABASE_URL, confirming runtime configuration is used.
