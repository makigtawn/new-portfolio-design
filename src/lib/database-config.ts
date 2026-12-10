export class DatabaseConfigurationError extends Error {
  constructor() {
    super(
      "DATABASE_URL is missing or invalid. Set a PostgreSQL connection URL in the project-root .env.local (or the server environment), then restart Next.js. Database scripts use the same environment files.",
    );
    this.name = "DatabaseConfigurationError";
  }
}
let warned = false;
export function databaseUrl(): string {
  const value = process.env.DATABASE_URL?.trim();
  try {
    const parsed = new URL(value ?? "");
    if (
      !["postgres:", "postgresql:"].includes(parsed.protocol) ||
      !parsed.hostname ||
      parsed.pathname.length < 2
    )
      throw new Error();
    warned = false;
    return value!;
  } catch {
    const error = new DatabaseConfigurationError();
    if (!warned) {
      console.warn(`[database] ${error.message}`);
      warned = true;
    }
    throw error;
  }
}
