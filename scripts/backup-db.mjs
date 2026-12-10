import "./load-env.mjs";
import { mkdir } from "node:fs/promises";
import { spawn } from "node:child_process";
import path from "node:path";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is required.");
const directory = process.env.BACKUP_DIR || "./backups";
await mkdir(directory, { recursive: true });
const filename = path.join(
  directory,
  `portfolio-${new Date().toISOString().replaceAll(/[:.]/g, "-")}.dump`,
);
await new Promise((resolve, reject) => {
  const child = spawn(
    "pg_dump",
    ["--format=custom", "--no-owner", "--file", filename, databaseUrl],
    { stdio: "inherit" },
  );
  child.once("error", reject);
  child.once("exit", (code) =>
    code === 0 ? resolve() : reject(new Error(`pg_dump exited with ${code}`)),
  );
});
console.log(`Created ${filename}`);
