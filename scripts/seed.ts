import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { closeDb, isDbConfigured } from "../lib/db";
import { seedDefaultProjects } from "../lib/projects";

function loadEnv() {
  for (const file of [".env.local", ".env"]) {
    const path = resolve(process.cwd(), file);
    if (!existsSync(path)) continue;
    const text = readFileSync(path, "utf8");
    for (const line of text.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const equals = trimmed.indexOf("=");
      if (equals === -1) continue;
      const key = trimmed.slice(0, equals).trim();
      let value = trimmed.slice(equals + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (key && !(key in process.env)) process.env[key] = value;
    }
  }
}

async function main() {
  loadEnv();

  if (!isDbConfigured()) {
    console.error("MONGODB_URI is not set. Add it to .env.local before seeding.");
    process.exitCode = 1;
    return;
  }

  const database = process.env.MONGODB_DB || "my-portfolio";
  console.log(`Seeding starter projects into “${database}”…`);
  try {
    const result = await seedDefaultProjects();
    console.log(
      `Done. ${result.inserted} inserted, ${result.skipped} already existed (left untouched).`,
    );
  } finally {
    await closeDb();
  }
}

main().catch((error) => {
  console.error("Seeding failed:", error);
  process.exitCode = 1;
});
