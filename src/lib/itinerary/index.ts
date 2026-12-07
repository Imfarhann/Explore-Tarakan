import { ITINERARY_CONFIG } from "./config";
import { getDailyBudgetLimit, getPlaceCost } from "./budget";
import { groupCandidates, isIslandPlace } from "./grouping";
import { isValidCoordinate } from "./haversine";
import { mulberry32 } from "./random";
import { getInterestMatch, scorePlace } from "./score";
import { scheduleDay } from "./schedule";
import { addDays, parseTimeToMinutes, resolveStartDate } from "./time";
import type {
  BudgetTier,
  Interest,
  ItineraryDay,
  ItineraryInput,
  ItineraryResult,
  ItineraryStatus,
  ItineraryWarning,
  NormalizedItineraryInput,
  Transport,
} from "@/types/itinerary";
import type { Place } from "@/types/place";
import { WARNING_CODES, addWarning } from "./warnings";

const INTERESTS: Interest[] = [
  "alam",
  "sejarah",
  "kuliner",
  "belanja",
  "religi",
  "pulau",
];

const BUDGETS: BudgetTier[] = ["hemat", "sedang", "bebas"];
const TRANSPORTS: Transport[] = ["motor", "mobil", "online"];

function isInterest(value: string): value is Interest {
  return (INTERESTS as string[]).includes(value);
}

function isBudgetTier(value: string): value is BudgetTier {
  return (BUDGETS as string[]).includes(value);
}

function isTransport(value: string): value is Transport {
  return (TRANSPORTS as string[]).includes(value);
}

function clampDays(value: number): 1 | 2 | 3 {
  if (!Number.isFinite(value)) {
    return ITINERARY_CONFIG.minDays as 1;
  }

  const rounded = Math.round(value);
  const clamped = Math.min(
    ITINERARY_CONFIG.maxDays,
    Math.max(ITINERARY_CONFIG.minDays, rounded),
  );

  return clamped as 1 | 2 | 3;
}

function normalizeInput(
  input: ItineraryInput,
  now: Date,
): NormalizedItineraryInput {
  const peopleValue = input.people ?? ITINERARY_CONFIG.defaultPeople;
  const seedValue = input.seed ?? ITINERARY_CONFIG.defaultSeed;
  const startTime =
    parseTimeToMinutes(input.startTime) !== null
      ? input.startTime
      : ITINERARY_CONFIG.defaultStartTime;

  return {
    ...input,
    days: clampDays(input.days),
    interests: Array.isArray(input.interests)
      ? input.interests.filter(isInterest)
      : [],
    budget: isBudgetTier(input.budget)
      ? input.budget
      : ITINERARY_CONFIG.defaultBudget,
    transport: isTransport(input.transport)
      ? input.transport
      : ITINERARY_CONFIG.defaultTransport,
    startTime,
    startDate: resolveStartDate(input.startDate, now),
    people:
      Number.isFinite(peopleValue) && peopleValue > 0
        ? Math.floor(peopleValue)
        : ITINERARY_CONFIG.defaultPeople,
    seed: Number.isFinite(seedValue)
      ? Math.trunc(seedValue)
      : ITINERARY_CONFIG.defaultSeed,
  };
}

function noMatchResult(): ItineraryResult {
  return {
    days: [],
    warnings: [{ code: WARNING_CODES.noMatch }],
    status: "no_match",
  };
}

function buildStatus(
  days: ItineraryDay[],
  groups: Place[][],
  dayCount: number,
): ItineraryStatus {
  const scheduledAttractions = days.reduce(
    (total, day) =>
      total +
      day.stops.filter((stop) => stop.kind === "attraction").length,
    0,
  );

  let expected = 0;

  for (let index = 0; index < dayCount; index += 1) {
    const group = groups[index] ?? [];
    expected += group.some(isIslandPlace)
      ? 1
      : ITINERARY_CONFIG.maxAttractionsPerDay;
  }

  return expected > 0 && scheduledAttractions >= expected
    ? "ok"
    : "partial";
}

function buildSummaryWarnings(
  days: ItineraryDay[],
  groups: Place[][],
): ItineraryWarning[] {
  const warnings: ItineraryWarning[] = [];
  addWarning(warnings, { code: WARNING_CODES.notEnoughCandidates });

  days.forEach((day, index) => {
    const group = groups[index] ?? [];

    if (group.some(isIslandPlace)) {
      return;
    }

    const count = day.stops.filter(
      (stop) => stop.kind === "attraction",
    ).length;

    if (count < ITINERARY_CONFIG.maxAttractionsPerDay) {
      addWarning(warnings, {
        code: WARNING_CODES.dayUnderfilled,
        params: { day: day.day, count },
      });
    }
  });

  return warnings;
}

export function generateItinerary(
  input: ItineraryInput,
  places: Place[],
  now: Date,
): ItineraryResult {
  const normalized = normalizeInput(input, now);
  const random = mulberry32(normalized.seed);
  const dailyBudget = getDailyBudgetLimit(
    normalized.budget,
    normalized.people,
  );

  const attractions = places.filter(
    (place) =>
      place.type === "attraction" &&
      place.is_published &&
      isValidCoordinate(place.lat, place.lng),
  );

  const foodPlaces = places.filter(
    (place) =>
      place.type === "food" &&
      place.is_published &&
      isValidCoordinate(place.lat, place.lng),
  );

  const filtered = attractions.filter((place) => {
    if (getPlaceCost(place, normalized.people) > dailyBudget) {
      return false;
    }

    if (
      normalized.interests.length > 0 &&
      getInterestMatch(place, normalized.interests) === 0
    ) {
      return false;
    }

    return true;
  });

  const ranked = filtered
    .map((place) => ({
      place,
      score:
        scorePlace(place, normalized.interests) +
        random() * ITINERARY_CONFIG.scoreJitter,
      tieBreaker: random(),
    }))
    .sort(
      (a, b) =>
        b.score - a.score || b.tieBreaker - a.tieBreaker,
    );

  const selected = ranked
    .slice(0, normalized.days * ITINERARY_CONFIG.maxAttractionsPerDay)
    .map((entry) => entry.place);

  if (selected.length === 0) {
    return noMatchResult();
  }

  const groups = groupCandidates(selected, normalized.days, random);
  const usedPlaceIds = new Set<string>();
  const scheduleWarnings: ItineraryWarning[] = [];
  const days: ItineraryDay[] = [];

  for (let index = 0; index < normalized.days; index += 1) {
    days.push(
      scheduleDay({
        dayNumber: index + 1,
        date: addDays(normalized.startDate, index),
        attractions: groups[index] ?? [],
        foodPlaces,
        input: normalized,
        usedPlaceIds,
        warnings: scheduleWarnings,
      }),
    );
  }

  const status = buildStatus(days, groups, normalized.days);
  const summaryWarnings =
    status === "partial"
      ? buildSummaryWarnings(days, groups)
      : [];

  return {
    days,
    warnings: [...summaryWarnings, ...scheduleWarnings],
    status,
  };
}

export * from "./config";
export * from "./haversine";
export * from "./score";
export * from "./grouping";
export * from "./schedule";
export * from "./warnings";
