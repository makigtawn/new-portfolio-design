# Launch checklist

- Review the actual published PostgreSQL content, project links, screenshots and alt text.
- Configure separate databases for production and preview/test environments. Never run the test suite against production.
- Set `DATABASE_URL`, a strong unique `ADMIN_PASSWORD`, a random `ADMIN_SESSION_SECRET` of at least 32 characters, and the real HTTPS `NEXT_PUBLIC_SITE_URL` on the host. Generate the session secret with `openssl rand -base64 32`.
- Leave `MEDIA_STORAGE_DIR` unset for PostgreSQL-only uploads. Set it only to a persistent writable volume; back up that volume if enabled.
- Run `npm ci`, `npm run db:generate`, and `npm run build`. The production build explicitly uses Webpack.
- Run `npm run db:migrate` before switching traffic. Run `npm run db:seed` only to initialize a new database; it preserves an existing document.
- Run formatting, lint, typecheck, database integration tests and the production Playwright suite. CI must pass for the release commit.
- Run `NODE_ENV=production npm run check:launch` with the real deployment environment.
- Schedule database backups and prove a restore into a separate database. Include media bytes and any optional media volume.
- On the deployed HTTPS URL verify login/logout, draft save, stale-save and stale-publish rejection, preview, publish, revision restore and uploads. Confirm public pages update after publishing without rebuilding and uploads survive a restart.
- Verify sitemap, canonical URLs, social images and all project pages. Keep a rollback build and database backup available.

The Compose file is for local development only. Its database port binds to localhost; its example password is not a production credential.
