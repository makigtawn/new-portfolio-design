# Portfolio operations runbook

Use a separate PostgreSQL database (with optional `MEDIA_STORAGE_DIR` volume) for local, preview, staging, and production. Required production secrets are `DATABASE_URL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, and `NEXT_PUBLIC_SITE_URL`.

Run `npm run db:migrate` during deployment before sending traffic to the application. Seed only a new environment with `npm run db:seed`; the seed preserves an existing site document and is not a production update mechanism.

Create a database backup with `DATABASE_URL="postgresql://..." npm run db:backup`. Restore only after stopping writes and confirming the target: `CONFIRM_RESTORE=yes DATABASE_URL="postgresql://..." npm run db:restore -- backups/file.dump`.

Back up the `MEDIA_STORAGE_DIR` volume alongside PostgreSQL. Restore the database first, then media, then smoke-test `/`, `/admin/login`, preview, publish, and media references.

To invalidate all sessions, rotate `ADMIN_SESSION_SECRET`; rotate `ADMIN_PASSWORD` if credentials are exposed. Review `AuditLog` for publish, import, media, and revert actions.

See [database runtime and environment loading](database-runtime.md) for environment precedence, host/container URLs, diagnostics and verification.

## Media storage and deployment checks

Leave `MEDIA_STORAGE_DIR` unset by default. Original images are stored in PostgreSQL and served from `/uploads/`. If enabled, the directory must be persistent and writable, and generated variants require its backup. Do not copy the optional local path into a host with a read-only filesystem.

Both save and publish use serializable transactions and compare the editor's last loaded content against the current draft. A 409 response means reload the draft before retrying; do not blindly retry stale publication.

Build with `npm run build` (explicit Webpack). Validate the production environment with `NODE_ENV=production npm run check:launch`, then perform the hosted smoke checks in `launch-checklist.md`. A successful local build does not verify host secrets, database reachability or HTTPS routing.

Use `pg_dump` and `pg_restore` from the same PostgreSQL major version as the target server (PostgreSQL 16 for the local Compose service). Newer clients can emit settings that older servers reject. Restore runs in a single transaction with exit-on-error, so a failed restore rolls back instead of leaving partial data. Verify restored published content, revisions and media bytes before accepting a backup as recoverable.
