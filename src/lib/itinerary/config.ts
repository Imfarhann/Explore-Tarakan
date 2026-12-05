import type { BudgetTier, Transport } from "@/types/itinerary";

export const ITINERARY_CONFIG = {
  timezoneOffsetMinutes: 8 * 60,
  minutesPerDay: 24 * 60,
  earthRadiusKm: 6371.0088,
  roadFactor: 1.3,
  speedsKmPerHour: {
    motor: 30,
    mobil: 25,
    online: 25,
  } satisfies Record<Transport, number>,
  maxAttractionsPerDay: 4,
  maxMealsPerDay: 2,
  lunchWindow: {
    start: "11:30",
    end: "13:30",
  },
  dinnerWindow: {
    start: "18:00",
    end: "20:00",
  },
  dayEndTime: "21:00",
  defaultStartTime: "08:00",
  defaultVisitDurationMin: 90,
  mealDurationMin: 60,
  islandDefaultDurationMin: 480,
  budgetLimits: {
    hemat: 100_000,
    sedang: 300_000,
    bebas: null,
  } satisfies Record<BudgetTier, number | null>,
  scoreWeights: {
    interest: 0.5,
    popularity: 0.3,
    proximity: 0.2,
  },
  scoreJitter: 0.05,
  popularityMax: 5,
  proximityRadiusKm: 30,
  cityCenter: {
    lat: 3.327,
    lng: 117.577,
  },
  defaultSeed: 1,
  defaultPeople: 1,
  defaultBudget: "sedang" as BudgetTier,
  defaultTransport: "motor" as Transport,
  kMeansIterations: 8,
  islandTag: "pulau",
  minDays: 1,
  maxDays: 3,
} as const;

export type ItineraryConfig = typeof ITINERARY_CONFIG;
