# Meklit Girmaw - Fullstack Developer

A responsive, editorial portfolio built with the Next.js App Router. PostgreSQL content is validated with Zod and editable through the protected admin area. `content/site.json` remains the seed/import source for a new environment.

The shipped identity, links, timelines, and outcomes are placeholders. Replace them before publishing. Project metrics are explicitly unverified placeholders and should only be replaced with measured results.

## Local setup

Requirements: Node.js 20.9 or newer and npm.

```sh
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. Replace the example admin password from `.env.example` before using the editor beyond local development. Generate a session secret with:

```sh
openssl rand -base64 32
```

Install dependencies with `npm ci` after the lockfile is available. The full checks are:

```sh
npm run format:check
npm run lint
npm run typecheck
npm test
npm run test:e2e
npm run build
```

`npm run test:e2e` starts a local Next.js server on port 3020 unless `PORT` or `PLAYWRIGHT_BASE_URL` is set. Playwright reads its test credentials from `.env.test`; create that file from `.env.test.example` before running the browser suite.

## Environment variables

| Variable               | Required   | Purpose                                                                                       |
| ---------------------- | ---------- | --------------------------------------------------------------------------------------------- |
| `ADMIN_PASSWORD`       | Yes        | The single password used to sign in to `/admin`.                                              |
| `ADMIN_SESSION_SECRET` | Yes        | At least 32 characters; signs the eight-hour admin session cookie.                            |
| `DATABASE_URL`         | Yes        | PostgreSQL connection string used by Prisma for drafts, publishes, revisions, and audit logs. |
| `MEDIA_STORAGE_DIR`    | Optional   | Persistent filesystem volume for uploaded media and generated variants.                       |
| `NEXT_PUBLIC_SITE_URL` | Production | Canonical public origin used by metadata, robots, and sitemap.                                |

PostgreSQL is the sole runtime content source. Draft saves and publishing create revision snapshots and audit entries. Missing database configuration fails explicitly; there is no GitHub or JSON runtime fallback.

## Admin save and upload flow

`/admin/login` checks the submitted password on the server and issues a `Secure`, HTTP-only, `SameSite=Strict` session cookie signed with `ADMIN_SESSION_SECRET`. The cookie expires after eight hours. The Next.js 16 Proxy request guard protects `/admin/*` and `/api/admin/*`, except the login entry points. Login failures use one generic message and an in-memory per-process limiter (five attempts per 15 minutes).

The editor presents structured, Zod-validated forms for profile, hero, projects, galleries, experience, services, sections, navigation, skills, testimonials, SEO, and theme. PostgreSQL drafts autosave after a short idle period, and Publish creates the live snapshot. The advanced JSON editor remains available for full import/export workflows.

Image upload accepts JPEG, PNG, and WebP up to 2 MB, checks file signatures as well as MIME type, strips metadata through Sharp, generates WebP variants and a blur placeholder, and records the asset in PostgreSQL. Image bytes are stored in PostgreSQL and served immediately. MEDIA_STORAGE_DIR is optional for additional local variants.

## Production deployment

Use a Node.js-compatible host and a separate PostgreSQL database. Configure `DATABASE_URL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, and the real HTTPS `NEXT_PUBLIC_SITE_URL`. Leave `MEDIA_STORAGE_DIR` unset unless the host provides a persistent writable volume; original upload bytes are stored in PostgreSQL.

Run `npm ci`, `npm run db:generate`, and `npm run build` (Webpack). Apply `npm run db:migrate` before sending traffic, and run `npm run db:seed` for a new environment. Start a self-hosted server with `npm start`. The local Compose database is not a production deployment configuration.

Next.js downloads Lexend during `next/font/google` builds, so the build environment must reach Google Fonts. See [the launch checklist](docs/launch-checklist.md) and [operations runbook](docs/runbook.md) for validation, backups and restoration.

## Replace placeholder content

Use `/admin` to edit all projects and content, save drafts, and publish immediately. `content/site.json` is only a bootstrap fixture. `npm run db:seed` preserves existing database content. The explicit `node --env-file=.env prisma/seed.mjs --replace-and-archive` imports current fixture content and archives previous draft/published snapshots first.

Notes are optional. When `notes` is missing or empty, the Notes navigation entry is hidden and the notes pages return not found. The `opengraph-image.tsx` route creates a profile-based social image; update its layout if the profile’s name or proof point needs a different fit.

## Runtime and verification

The single-owner admin uses structured forms with JSON import/export. PostgreSQL stores drafts, published snapshots, revisions, audit entries and uploaded images. Both save and publish reject stale editor snapshots; publishing makes the new content live without a rebuild.

Route protection uses the Next.js 16 `proxy.ts` convention. Login rate limiting is per process, so multiple instances do not share attempt counters.

Copy `.env.test.example` to `.env.test`. Set `DATABASE_URL` and `TEST_DATABASE_URL` to the same isolated local database named `theme_test`, apply migrations, and run the tests. For browser checks against a production build, use `PLAYWRIGHT_SERVER_MODE=production npm run test:e2e`. Never point tests at the portfolio database.

Local tests do not replace the deployed smoke checks in [docs/launch-checklist.md](docs/launch-checklist.md).

Database setup and troubleshooting: [PostgreSQL runtime report](docs/database-runtime.md). Use `npm run db:validate`, `npm run db:generate`, and `npm run db:migrate` so CLI commands use the same environment-file precedence as Next.js.
