import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import nextEnv from "@next/env";
import { createClient } from "@supabase/supabase-js";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Add them to .env.local.",
  );
  process.exit(1);
}

const seedPath = path.join(process.cwd(), "supabase", "seed.json");

if (!existsSync(seedPath)) {
  console.error(`Seed file not found: ${seedPath}`);
  process.exit(1);
}

let seedData;

try {
  seedData = JSON.parse(await readFile(seedPath, "utf8"));
} catch (error) {
  console.error(`Could not parse ${seedPath}:`, error);
  process.exit(1);
}

const places = Array.isArray(seedData) ? seedData : seedData.places;

if (!Array.isArray(places) || places.length === 0) {
  console.error(
    "seed.json must contain a non-empty array of places or an object with a places array.",
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

const { error } = await supabase
  .from("places")
  .upsert(places, { onConflict: "slug" });

if (error) {
  console.error("Seed failed:", error.message);
  process.exit(1);
}

console.log(`Seeded ${places.length} places from supabase/seed.json.`);
