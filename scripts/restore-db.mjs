import "./load-env.mjs";
import { spawn } from "node:child_process";

const databaseUrl = process.env.DATABASE_URL;
const filename = process.argv[2];
if (!databaseUrl || !filename)
  throw new Error(
    "Usage: DATABASE_URL=... node scripts/restore-db.mjs backups/file.dump",
  );
if (process.env.CONFIRM_RESTORE !== "yes")
  throw new Error("Set CONFIRM_RESTORE=yes to restore a backup.");
await new Promise((resolve, reject) => {
  const child = spawn(
    "pg_restore",
    [
      "--single-transaction",
      "--exit-on-error",
      "--clean",
      "--if-exists",
      "--no-owner",
      "--dbname",
      databaseUrl,
      filename,
    ],
    { stdio: "inherit" },
  );
  child.once("error", reject);
  child.once("exit", (code) =>
    code === 0
      ? resolve()
      : reject(new Error(`pg_restore exited with ${code}`)),
  );
});
console.log(`Restored ${filename}`);
