import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
const mocks = vi.hoisted(() => ({
  construct: vi.fn(),
  disconnect: vi.fn().mockResolvedValue(undefined),
  find: vi.fn(),
}));
vi.mock("@prisma/client", () => ({
  PrismaClient: class {
    constructor(options: unknown) {
      mocks.construct(options);
    }
    $disconnect = mocks.disconnect;
    siteDocument = { findUnique: mocks.find };
  },
}));
import { getPrisma } from "@/src/lib/db";
import {
  databaseUrl,
  DatabaseConfigurationError,
} from "@/src/lib/database-config";
import { proxy } from "../proxy";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  mocks.construct.mockClear();
  delete (globalThis as { portfolioDatabase?: unknown }).portfolioDatabase;
});
describe("database configuration and request guard", () => {
  it("does not create Prisma when configuration is absent and logs a safe diagnostic once", () => {
    vi.stubEnv("DATABASE_URL", "");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => getPrisma()).toThrow(DatabaseConfigurationError);
    expect(() => getPrisma()).toThrow(/DATABASE_URL/);
    expect(mocks.construct).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledTimes(1);
  });
  it("uses the configured URL explicitly and reuses a single client", () => {
    vi.stubEnv(
      "DATABASE_URL",
      "postgresql://user:secret@localhost:5432/example",
    );
    const first = getPrisma();
    expect(getPrisma()).toBe(first);
    expect(mocks.construct).toHaveBeenCalledTimes(1);
    expect(mocks.construct).toHaveBeenCalledWith({
      datasources: { db: { url: process.env.DATABASE_URL } },
    });
  });
  it("rejects malformed configuration without exposing its value", () => {
    vi.stubEnv("DATABASE_URL", "https://secret.example/path");
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => databaseUrl()).toThrow(DatabaseConfigurationError);
    try {
      databaseUrl();
    } catch (error) {
      expect(String(error)).not.toContain("secret.example");
    }
  });
  it("returns a no-store 503 page and API response before Prisma can run", async () => {
    vi.stubEnv("DATABASE_URL", "");
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const page = await proxy(new NextRequest("http://localhost/"));
    expect(page.status).toBe(503);
    expect(page.headers.get("cache-control")).toBe("no-store");
    expect(await page.text()).toContain("Website temporarily unavailable");
    const api = await proxy(
      new NextRequest("http://localhost/api/admin/content"),
    );
    expect(api.status).toBe(503);
    expect(await api.json()).toHaveProperty("error");
    expect(mocks.construct).not.toHaveBeenCalled();
  });
});
