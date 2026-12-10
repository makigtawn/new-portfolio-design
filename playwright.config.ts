import { defineConfig, devices } from "@playwright/test";
import { existsSync } from "node:fs";

if (existsSync(".env.test")) process.loadEnvFile(".env.test");

const mode = process.env.PLAYWRIGHT_SERVER_MODE ?? "dev";
const port = process.env.PORT ?? "3020";
const adminPassword = process.env.ADMIN_PASSWORD;
const adminSessionSecret = process.env.ADMIN_SESSION_SECRET;
if (!adminPassword || !adminSessionSecret) {
  throw new Error(
    "Copy .env.test.example to .env.test before running Playwright.",
  );
}
process.env.ADMIN_PASSWORD = adminPassword;
process.env.ADMIN_SESSION_SECRET = adminSessionSecret;
const testDatabase = process.env.TEST_DATABASE_URL;
if (!testDatabase || process.env.DATABASE_URL !== testDatabase)
  throw new Error(
    "Set DATABASE_URL and TEST_DATABASE_URL to the same isolated local theme_test database.",
  );
const database = new URL(testDatabase);
if (
  !["localhost", "127.0.0.1"].includes(database.hostname) ||
  database.pathname !== "/theme_test"
)
  throw new Error("Browser tests require local theme_test.");

const serverHost = "127.0.0.1";
const appUrl = process.env.PLAYWRIGHT_BASE_URL ?? `http://localhost:${port}`;
const serverCommand =
  mode === "production"
    ? `npm run start -- --hostname ${serverHost} --port ${port}`
    : `npm run dev -- --hostname ${serverHost} --port ${port}`;
const browserPath = process.env.PLAYWRIGHT_CHROMIUM_PATH;

export default defineConfig({
  globalSetup: "./tests/e2e/setup.ts",
  testDir: ".",
  testMatch: ["e2e/**/*.spec.ts", "tests/e2e/**/*.spec.ts"],
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: appUrl,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    launchOptions: browserPath ? { executablePath: browserPath } : undefined,
    ...devices["Desktop Chrome"],
  },
  webServer: [
    {
      command: serverCommand,
      // Server readiness must not require content before globalSetup seeds it.
      url: `${appUrl}/icon.svg`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      env: {
        ...process.env,
        ADMIN_PASSWORD: adminPassword,
        ADMIN_SESSION_SECRET: adminSessionSecret,
        TRUST_PROXY: process.env.TRUST_PROXY ?? "1",
        NEXT_PUBLIC_SITE_URL:
          process.env.NEXT_PUBLIC_SITE_URL ?? `http://localhost:${port}`,
      },
    },
  ],
});
