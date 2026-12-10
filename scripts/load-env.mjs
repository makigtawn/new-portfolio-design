import nextEnv from "@next/env";
import { fileURLToPath } from "node:url";

// Same precedence as Next.js; existing process environment always wins.
const root = fileURLToPath(new URL("../", import.meta.url));
nextEnv.loadEnvConfig(root, process.env.NODE_ENV !== "production");
