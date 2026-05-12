import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..", "..");

describe("current_org_id() contract (migrations)", () => {
  it("latest migration definition is SECURITY DEFINER and resolves org via auth.uid()", () => {
    const migrationsDir = path.join(root, "supabase/migrations");
    const files = readdirSync(migrationsDir)
      .filter((f) => f.endsWith(".sql"))
      .sort();

    let latest = "";
    for (const file of files) {
      const text = readFileSync(path.join(migrationsDir, file), "utf8");
      if (!/create\s+or\s+replace\s+function\s+public\.current_org_id\s*\(\)/i.test(text)) {
        continue;
      }
      const match = text.match(
        /create\s+or\s+replace\s+function\s+public\.current_org_id\s*\(\)[\s\S]*?\$\$\s*;/i,
      );
      if (match) latest = match[0];
    }

    expect(latest.length).toBeGreaterThan(40);
    expect(latest).toMatch(/security\s+definer/i);
    expect(latest).toMatch(/auth\.uid\s*\(\)/i);
    expect(latest).toMatch(/organization_id/i);
    expect(latest).toMatch(/public\.profiles/i);
    expect(latest).toMatch(/stable/i);
  });

  it("RLS policies reference current_org_id for tenant-scoped tables (signal)", () => {
    const migrationsDir = path.join(root, "supabase/migrations");
    const files = readdirSync(migrationsDir)
      .filter((f) => f.endsWith(".sql"))
      .sort();
    const combined = files.map((f) => readFileSync(path.join(migrationsDir, f), "utf8")).join("\n");
    expect(combined).toMatch(/current_org_id\s*\(\)/);
    expect(combined).toMatch(/organization_id\s*=\s*public\.current_org_id/i);
  });
});
