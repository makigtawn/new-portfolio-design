import { PrismaClient } from "@prisma/client";
import { databaseUrl } from "./database-config";

const state = globalThis as unknown as {
  portfolioDatabase?: { url: string; client: PrismaClient };
};

export function getPrisma(): PrismaClient {
  // Resolve only when used, after Next.js has loaded its environment. Passing
  // the URL explicitly avoids an engine retaining an earlier missing env value.
  const url = databaseUrl();
  if (state.portfolioDatabase?.url !== url) {
    const previous = state.portfolioDatabase;
    state.portfolioDatabase = {
      url,
      client: new PrismaClient({ datasources: { db: { url } } }),
    };
    if (previous) void previous.client.$disconnect().catch(() => {});
  }
  return state.portfolioDatabase!.client;
}
