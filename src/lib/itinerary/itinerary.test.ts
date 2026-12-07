import { describe, expect, it } from "vitest";
import { generateItinerary } from "./index";
import { haversineKm } from "./haversine";
import { resolveStartDate } from "./time";
import type { ItineraryInput } from "@/types/itinerary";
import type { OpeningHours, Place } from "@/types/place";

const NOW = new Date("2026-01-01T00:00:00.000Z");

function run(input: ItineraryInput, places: Place[]) {
  return generateItinerary(input, places, NOW);
}

describe("resolveStartDate", () => {
  it("memakai tanggal eksplisit yang valid apa adanya", () => {
    expect(resolveStartDate("2026-03-10", NOW)).toBe("2026-03-10");
  });

  it("memakai tanggal hari ini WITA sebelum tengah malam", () => {
    expect(
      resolveStartDate(undefined, new Date("2026-03-09T15:59:00.000Z")),
    ).toBe("2026-03-09");
  });

  it("berganti hari tepat pada tengah malam WITA (UTC+8)", () => {
    expect(
      resolveStartDate(undefined, new Date("2026-03-09T16:00:00.000Z")),
    ).toBe("2026-03-10");
  });

  it("mengabaikan tanggal tidak valid dan memakai hari ini WITA", () => {
    expect(
      resolveStartDate("2026-02-30", new Date("2026-03-09T16:00:00.000Z")),
    ).toBe("2026-03-10");
  });
});

let sequence = 0;

function makePlace(overrides: Partial<Place> = {}): Place {
  sequence += 1;
  const id = overrides.id ?? `place-${sequence}`;

  return {
    id,
    slug: overrides.slug ?? id,
    type: overrides.type ?? "attraction",
    category: overrides.category ?? "alam",
    name_id: overrides.name_id ?? `Tempat ${id}`,
    name_en: overrides.name_en ?? `Place ${id}`,
    summary_id: null,
    summary_en: null,
    description_id: null,
    description_en: null,
    lat: overrides.lat ?? 3.327,
    lng: overrides.lng ?? 117.577,
    address: null,
    price_min: 0,
    price_max: 0,
    price_level: 1,
    opening_hours: {},
    visit_duration_min: 60,
    popularity: 3,
    tags: ["alam"],
    tips_id: null,
    tips_en: null,
    cover_image: null,
    gallery: [],
    maps_url: null,
    is_published: true,
    updated_at: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

function makeInput(overrides: Partial<ItineraryInput> = {}): ItineraryInput {
  return {
    days: 1,
    interests: ["alam"],
    budget: "bebas",
    transport: "motor",
    startTime: "08:00",
    startDate: "2026-01-05",
    seed: 42,
    ...overrides,
  };
}

function allStops(result: ReturnType<typeof generateItinerary>) {
  return result.days.flatMap((day) => day.stops);
}

function placeById(places: Place[], id: string): Place {
  const place = places.find((item) => item.id === id);

  if (!place) {
    throw new Error(`Missing fixture place ${id}`);
  }

  return place;
}

describe("haversine", () => {
  it("menghitung jarak yang diketahui secara akurat", () => {
    const equatorDegree = haversineKm(
      { lat: 0, lng: 0 },
      { lat: 0, lng: 1 },
    );

    expect(equatorDegree).toBeCloseTo(111.19, 1);

    const tarakan = haversineKm(
      { lat: 3.327, lng: 117.577 },
      { lat: 3.327, lng: 117.677 },
    );

    expect(tarakan).toBeGreaterThan(10.9);
    expect(tarakan).toBeLessThan(11.3);
  });
});

describe("generateItinerary", () => {
  it("tidak menjadwalkan tempat di luar jam buka, termasuk hari tutup", () => {
    const openPlace = makePlace({
      id: "open",
      opening_hours: { mon: ["09:00", "10:00"] } as OpeningHours,
    });
    const closedPlace = makePlace({
      id: "closed",
      opening_hours: { mon: null } as OpeningHours,
    });
    const tooShortPlace = makePlace({
      id: "too-short",
      visit_duration_min: 120,
      opening_hours: { mon: ["09:00", "10:00"] } as OpeningHours,
    });
    const unverifiedPlace = makePlace({ id: "unverified" });

    const result = run(makeInput(), [
      openPlace,
      closedPlace,
      tooShortPlace,
      unverifiedPlace,
    ]);

    const stops = allStops(result);
    const ids = stops.map((stop) => stop.placeId);

    expect(ids).toContain("open");
    expect(ids).not.toContain("closed");
    expect(ids).not.toContain("too-short");

    const openStop = stops.find((stop) => stop.placeId === "open");

    expect(openStop?.arrive).toBe("09:00");
    expect(openStop?.leave).toBe("10:00");
    expect(openStop?.hoursVerified).toBe(true);

    const unverifiedStop = stops.find(
      (stop) => stop.placeId === "unverified",
    );

    expect(unverifiedStop?.hoursVerified).toBe(false);
    expect(result.warnings).toContainEqual({
      code: "HOURS_UNVERIFIED",
      params: { placeId: "unverified" },
    });
  });

  it("tidak menjadwalkan tempat pada hari yang bernilai null", () => {
    const closedPlace = makePlace({
      id: "closed-monday",
      opening_hours: { mon: null } as OpeningHours,
    });

    const result = run(makeInput({ startDate: "2026-01-05" }), [
      closedPlace,
    ]);

    const ids = allStops(result).map((stop) => stop.placeId);

    expect(ids).not.toContain("closed-monday");
  });

  it("menjadwalkan hari yang tidak ada di objek dengan hoursVerified false", () => {
    const missingDayPlace = makePlace({
      id: "missing-monday",
      opening_hours: { tue: ["09:00", "10:00"] } as OpeningHours,
    });

    const result = run(makeInput({ startDate: "2026-01-05" }), [
      missingDayPlace,
    ]);

    const stop = allStops(result).find(
      (item) => item.placeId === "missing-monday",
    );

    expect(stop).toBeDefined();
    expect(stop?.hoursVerified).toBe(false);
    expect(result.warnings).toContainEqual({
      code: "HOURS_UNVERIFIED",
      params: { placeId: "missing-monday" },
    });
  });

  it("deterministik untuk input dan seed yang sama", () => {
    const places = Array.from({ length: 10 }, (_, index) =>
      makePlace({ id: `attraction-${index}` }),
    );

    const input = makeInput({ seed: 7 });

    expect(run(input, places)).toEqual(
      run(input, places),
    );

    const otherSeed = run(
      { ...input, seed: 99 },
      places,
    );

    expect(otherSeed.status).toBe("ok");
    expect(otherSeed).not.toEqual(run(input, places));
  });

  it("tidak menghasilkan tempat duplikat dalam satu itinerary", () => {
    const attractions = Array.from({ length: 8 }, (_, index) =>
      makePlace({
        id: `attraction-${index}`,
        lat: 3.32 + index * 0.004,
        lng: 117.57 + index * 0.003,
      }),
    );
    const food = Array.from({ length: 4 }, (_, index) =>
      makePlace({
        id: `food-${index}`,
        type: "food",
        category: "seafood",
        tags: ["kuliner"],
        lat: 3.328 + index * 0.002,
        lng: 117.578 + index * 0.002,
      }),
    );

    const result = run(
      makeInput({ days: 2 }),
      [...attractions, ...food],
    );
    const ids = allStops(result).map((stop) => stop.placeId);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it("menempatkan tempat bertag pulau sebagai satu hari penuh", () => {
    const island = makePlace({
      id: "island",
      tags: ["pulau"],
      visit_duration_min: 480,
      lat: 3.4,
      lng: 117.7,
    });
    const regular = Array.from({ length: 3 }, (_, index) =>
      makePlace({
        id: `regular-${index}`,
        lat: 3.32 + index * 0.003,
        lng: 117.57 + index * 0.003,
      }),
    );

    const result = run(
      makeInput({ interests: ["alam", "pulau"] }),
      [island, ...regular],
    );

    expect(result.days).toHaveLength(1);

    const attractionStops = result.days[0].stops.filter(
      (stop) => stop.kind === "attraction",
    );

    expect(attractionStops).toHaveLength(1);
    expect(attractionStops[0].placeId).toBe("island");
    expect(
      result.days[0].stops.some((stop) => stop.kind === "meal"),
    ).toBe(false);
    expect(result.warnings).toContainEqual({
      code: "ISLAND_FULL_DAY",
    });
  });

  it("budget hemat tidak memilih tempat yang melewati batas", () => {
    const places = [
      makePlace({ id: "cheap", price_max: 20_000 }),
      makePlace({ id: "medium", price_max: 60_000 }),
      makePlace({ id: "expensive", price_max: 150_000 }),
      makePlace({
        id: "meal",
        type: "food",
        category: "seafood",
        tags: ["kuliner"],
        price_max: 30_000,
      }),
    ];

    const result = run(
      makeInput({ budget: "hemat" }),
      places,
    );
    const stops = allStops(result);
    const total = stops.reduce(
      (sum, stop) =>
        sum + placeById(places, stop.placeId).price_max,
      0,
    );

    expect(stops.map((stop) => stop.placeId)).not.toContain("expensive");
    expect(total).toBeLessThanOrEqual(100_000);
  });

  it("mengembalikan no_match tanpa error saat tidak ada kandidat", () => {
    const result = run(makeInput(), []);

    expect(result.status).toBe("no_match");
    expect(result.days).toEqual([]);
    expect(result.warnings).toContainEqual({ code: "NO_MATCH" });
  });

  it("mengembalikan partial tanpa duplikasi saat kandidat kurang", () => {
    const places = [
      makePlace({ id: "only-1", lat: 3.32, lng: 117.57 }),
      makePlace({ id: "only-2", lat: 3.33, lng: 117.58 }),
    ];

    const result = run(makeInput(), places);
    const ids = allStops(result).map((stop) => stop.placeId);

    expect(result.status).toBe("partial");
    expect(result.days).toHaveLength(1);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toHaveLength(2);
    expect(result.warnings).toContainEqual({
      code: "NOT_ENOUGH_CANDIDATES",
    });
    expect(result.warnings).toContainEqual({
      code: "DAY_UNDERFILLED",
      params: { day: 1, count: 2 },
    });
  });

  it("mengisi slot makan siang dan makan malam dari food terdekat", () => {
    const attractions = Array.from({ length: 3 }, (_, index) =>
      makePlace({
        id: `attraction-${index}`,
        lat: 3.32 + index * 0.003,
        lng: 117.57 + index * 0.003,
      }),
    );
    const food = Array.from({ length: 3 }, (_, index) =>
      makePlace({
        id: `food-${index}`,
        type: "food",
        category: "seafood",
        tags: ["kuliner"],
        lat: 3.328 + index * 0.002,
        lng: 117.578 + index * 0.002,
      }),
    );
    const places = [...attractions, ...food];

    const result = run(makeInput(), places);
    const meals = allStops(result).filter(
      (stop) => stop.kind === "meal",
    );

    expect(meals).toHaveLength(2);
    expect(
      meals.some(
        (meal) =>
          meal.arrive >= "11:30" &&
          meal.arrive <= "12:30" &&
          meal.leave <= "13:30",
      ),
    ).toBe(true);
    expect(
      meals.some(
        (meal) =>
          meal.arrive >= "18:00" &&
          meal.arrive <= "19:00" &&
          meal.leave <= "20:00",
      ),
    ).toBe(true);
    expect(
      meals.every((meal) => meal.placeId.startsWith("food-")),
    ).toBe(true);
  });

  it("tidak ada stop yang selesai setelah 21:00", () => {
    const places = Array.from({ length: 4 }, (_, index) =>
      makePlace({
        id: `long-${index}`,
        visit_duration_min: 240,
        lat: 3.32 + index * 0.003,
        lng: 117.57 + index * 0.003,
      }),
    );

    const result = run(makeInput(), places);
    const stops = allStops(result);

    expect(stops.length).toBeGreaterThan(0);

    for (const stop of stops) {
      expect(stop.leave <= "21:00").toBe(true);
    }
  });
});
