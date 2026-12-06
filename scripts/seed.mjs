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

const mode = process.argv[2];

if (mode && mode !== "places" && mode !== "articles") {
  console.error(`Unknown seed target: ${mode}. Use "places" or "articles".`);
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

async function readSeedFile(relativePath) {
  const seedPath = path.join(process.cwd(), relativePath);

  if (!existsSync(seedPath)) {
    return null;
  }

  try {
    return JSON.parse(await readFile(seedPath, "utf8"));
  } catch (error) {
    console.error(`Could not parse ${seedPath}:`, error);
    process.exit(1);
  }
}

function getRows(seedData, key) {
  if (Array.isArray(seedData)) {
    return seedData;
  }

  return seedData?.[key];
}

async function seedPlaces() {
  const seedData = await readSeedFile("supabase/seed.json");

  if (seedData === null) {
    console.error("Seed file not found: supabase/seed.json");
    process.exit(1);
  }

  const places = getRows(seedData, "places");

  if (!Array.isArray(places) || places.length === 0) {
    console.error(
      "supabase/seed.json must contain a non-empty array of places or an object with a places array.",
    );
    process.exit(1);
  }

  const { error } = await supabase
    .from("places")
    .upsert(places, { onConflict: "slug" });

  if (error) {
    console.error("Places seed failed:", error.message);
    process.exit(1);
  }

  console.log(`Seeded ${places.length} places from supabase/seed.json.`);
}

async function seedArticles() {
  const seedData = await readSeedFile("supabase/articles.seed.json");

  if (seedData === null) {
    console.log(
      "Skipped articles: supabase/articles.seed.json was not found.",
    );
    return;
  }

  const articles = getRows(seedData, "articles");

  if (!Array.isArray(articles) || articles.length === 0) {
    console.error(
      "supabase/articles.seed.json must contain a non-empty array of articles or an object with an articles array.",
    );
    process.exit(1);
  }

  const { error } = await supabase
    .from("articles")
    .upsert(articles, { onConflict: "slug" });

  if (error) {
    console.error("Articles seed failed:", error.message);
    process.exit(1);
  }

  console.log(
    `Seeded ${articles.length} articles from supabase/articles.seed.json.`,
  );
}

if (mode === "places") {
  await seedPlaces();
} else if (mode === "articles") {
  await seedArticles();
} else {
  await seedPlaces();
  await seedArticles();
}
