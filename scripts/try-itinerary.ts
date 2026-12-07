import { loadEnvConfig } from "@next/env";
import { createClient } from "@supabase/supabase-js";
import { generateItinerary } from "@/lib/itinerary";
import type {
  ItineraryInput,
  ItineraryResult,
  ItineraryWarning,
} from "@/types/itinerary";
import type { Place } from "@/types/place";

loadEnvConfig(process.cwd());

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !anonKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY. Add them to .env.local.",
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, anonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

const { data, error } = await supabase
  .from("places")
  .select("*")
  .eq("is_published", true);

if (error) {
  console.error("Failed to load places:", error.message);
  process.exit(1);
}

const places = (data ?? []) as Place[];

if (places.length === 0) {
  console.error("No published places returned from Supabase.");
  process.exit(1);
}

const names = new Map(places.map((place) => [place.id, place.name_id]));

const baseInput: ItineraryInput = {
  days: 1,
  interests: ["alam"],
  budget: "sedang",
  transport: "motor",
  startTime: "08:00",
  people: 1,
  seed: 1,
};

type Scenario = {
  label: string;
  input: ItineraryInput;
};

const scenarios: Scenario[] = [
  {
    label: "1 hari - alam",
    input: { ...baseInput, days: 1, interests: ["alam"] },
  },
  {
    label: "2 hari - sejarah + kuliner",
    input: { ...baseInput, days: 2, interests: ["sejarah", "kuliner"] },
  },
  {
    label: "3 hari - campuran",
    input: {
      ...baseInput,
      days: 3,
      interests: ["alam", "sejarah", "kuliner", "belanja", "religi"],
    },
  },
  {
    label: "budget hemat",
    input: { ...baseInput, days: 2, budget: "hemat" },
  },
  {
    label: "seed 1",
    input: { ...baseInput, days: 2, seed: 1 },
  },
  {
    label: "seed 2",
    input: { ...baseInput, days: 2, seed: 2 },
  },
];

function formatWarning(warning: ItineraryWarning): string {
  if (!warning.params) {
    return warning.code;
  }

  return `${warning.code}(${JSON.stringify(warning.params)})`;
}

function printResult(
  label: string,
  input: ItineraryInput,
  result: ItineraryResult,
): void {
  console.log(`\n=== ${label} ===`);
  console.log(
    `input: days=${input.days} interests=${input.interests.join(",")} budget=${input.budget} transport=${input.transport} seed=${input.seed ?? "-"}`,
  );
  console.log(`status: ${result.status}`);

  if (result.days.length === 0) {
    console.log("  (tidak ada hari terjadwal)");
  }

  for (const day of result.days) {
    console.log(
      `Hari ${day.day} (${day.date}) - total ${day.totalKm.toFixed(1)} km`,
    );

    if (day.stops.length === 0) {
      console.log("  (tidak ada aktivitas)");
    }

    for (const stop of day.stops) {
      const name = names.get(stop.placeId) ?? stop.placeId;
      console.log(
        `  ${stop.arrive}-${stop.leave}  ${name} [${stop.kind}]  +${stop.distanceFromPrevKm.toFixed(1)} km / ${stop.travelFromPrevMin} min`,
      );
    }
  }

  if (result.warnings.length > 0) {
    console.log(
      `warnings: ${result.warnings.map(formatWarning).join(", ")}`,
    );
  }
}

console.log(`Loaded ${places.length} published places.`);

const now = new Date();

for (const scenario of scenarios) {
  printResult(
    scenario.label,
    scenario.input,
    generateItinerary(scenario.input, places, now),
  );
}
