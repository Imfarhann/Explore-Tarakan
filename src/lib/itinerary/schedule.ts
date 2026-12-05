import { ITINERARY_CONFIG } from "./config";
import { getDailyBudgetLimit, getPlaceCost } from "./budget";
import { isIslandPlace, orderByNearestNeighbor } from "./grouping";
import {
  roadDistanceKm,
  travelMinutes,
  type Coordinate,
} from "./haversine";
import {
  formatMinutesAsTime,
  getDayKey,
  parseTimeToMinutes,
} from "./time";
import type {
  ItineraryDay,
  ItineraryStop,
  ItineraryWarning,
  NormalizedItineraryInput,
} from "@/types/itinerary";
import type { DayOfWeek, Place } from "@/types/place";
import { WARNING_CODES, addWarning } from "./warnings";

type DayWindow = {
  start: number;
  end: number;
};

type MealKind = "lunch" | "dinner";

type OpeningInfo = {
  open: boolean;
  verified: boolean;
  allDay: boolean;
  openMin?: number;
  closeMin?: number;
};

type ScheduleDayArgs = {
  dayNumber: number;
  date: string;
  attractions: Place[];
  foodPlaces: Place[];
  input: NormalizedItineraryInput;
  usedPlaceIds: Set<string>;
  warnings: ItineraryWarning[];
};

function getWindow(start: string, end: string): DayWindow {
  return {
    start: parseTimeToMinutes(start) ?? 0,
    end: parseTimeToMinutes(end) ?? 0,
  };
}

function getVisitDuration(place: Place): number {
  if (place.visit_duration_min && place.visit_duration_min > 0) {
    return place.visit_duration_min;
  }

  return ITINERARY_CONFIG.defaultVisitDurationMin;
}

export function getOpeningInfo(
  place: Place,
  dayKey: DayOfWeek,
): OpeningInfo {
  const hours = place.opening_hours;

  if (!hours || Object.keys(hours).length === 0) {
    return { open: true, verified: false, allDay: true };
  }

  if (!(dayKey in hours)) {
    return { open: true, verified: false, allDay: true };
  }

  const range = hours[dayKey];

  if (range === null || range === undefined) {
    return { open: false, verified: true, allDay: false };
  }

  const openMin = parseTimeToMinutes(range[0]);
  const rawCloseMin = parseTimeToMinutes(range[1]);

  if (openMin === null || rawCloseMin === null) {
    return { open: true, verified: false, allDay: true };
  }

  const closeMin =
    rawCloseMin <= openMin
      ? rawCloseMin + ITINERARY_CONFIG.minutesPerDay
      : rawCloseMin;

  return { open: true, verified: true, allDay: false, openMin, closeMin };
}

function addHoursWarning(
  warnings: ItineraryWarning[],
  place: Place,
): void {
  addWarning(warnings, {
    code: WARNING_CODES.hoursUnverified,
    params: { placeId: place.id },
  });
}

function emptyDay(dayNumber: number, date: string): ItineraryDay {
  return { day: dayNumber, date, stops: [], totalKm: 0 };
}

function scheduleIslandDay(
  args: ScheduleDayArgs,
  place: Place,
  startTime: number,
  dayEnd: number,
): ItineraryDay {
  const { dayNumber, date, input, usedPlaceIds, warnings } = args;
  const dayKey = getDayKey(date);
  const opening = getOpeningInfo(place, dayKey);

  if (!opening.open) {
    return emptyDay(dayNumber, date);
  }

  const duration = place.visit_duration_min
    ? Math.max(place.visit_duration_min, 0)
    : ITINERARY_CONFIG.islandDefaultDurationMin;
  const travelMin = travelMinutes(
    ITINERARY_CONFIG.cityCenter,
    place,
    input.transport,
  );
  const distanceKm = roadDistanceKm(ITINERARY_CONFIG.cityCenter, place);
  let arrival = startTime + travelMin;

  if (!opening.allDay && opening.openMin !== undefined) {
    arrival = Math.max(arrival, opening.openMin);
  }

  if (
    !opening.allDay &&
    opening.closeMin !== undefined &&
    arrival + duration > opening.closeMin
  ) {
    return emptyDay(dayNumber, date);
  }

  if (arrival >= dayEnd) {
    return emptyDay(dayNumber, date);
  }

  const cost = getPlaceCost(place, input.people);

  if (cost > getDailyBudgetLimit(input.budget, input.people)) {
    return emptyDay(dayNumber, date);
  }

  const leave = Math.min(arrival + duration, dayEnd);

  if (leave <= arrival) {
    return emptyDay(dayNumber, date);
  }

  if (!opening.verified) {
    addHoursWarning(warnings, place);
  }

  addWarning(warnings, {
    code: WARNING_CODES.islandFullDay,
  });

  usedPlaceIds.add(place.id);

  return {
    day: dayNumber,
    date,
    stops: [
      {
        placeId: place.id,
        arrive: formatMinutesAsTime(arrival),
        leave: formatMinutesAsTime(leave),
        travelFromPrevMin: travelMin,
        distanceFromPrevKm: distanceKm,
        kind: "attraction",
        hoursVerified: opening.verified,
      },
    ],
    totalKm: distanceKm,
  };
}

export function scheduleDay(args: ScheduleDayArgs): ItineraryDay {
  const {
    dayNumber,
    date,
    attractions,
    foodPlaces,
    input,
    usedPlaceIds,
    warnings,
  } = args;

  const dayKey = getDayKey(date);
  const startTime =
    parseTimeToMinutes(input.startTime) ??
    parseTimeToMinutes(ITINERARY_CONFIG.defaultStartTime) ??
    0;
  const dayEnd = parseTimeToMinutes(ITINERARY_CONFIG.dayEndTime) ?? 0;
  const lunchWindow = getWindow(
    ITINERARY_CONFIG.lunchWindow.start,
    ITINERARY_CONFIG.lunchWindow.end,
  );
  const dinnerWindow = getWindow(
    ITINERARY_CONFIG.dinnerWindow.start,
    ITINERARY_CONFIG.dinnerWindow.end,
  );
  const dailyBudget = getDailyBudgetLimit(input.budget, input.people);

  const ordered = orderByNearestNeighbor(attractions);
  const islandPlace = ordered.find(isIslandPlace);

  if (islandPlace) {
    return scheduleIslandDay(args, islandPlace, startTime, dayEnd);
  }

  if (ordered.length === 0) {
    return emptyDay(dayNumber, date);
  }

  const stops: ItineraryStop[] = [];
  let current = startTime;
  let previous: Coordinate = ITINERARY_CONFIG.cityCenter;
  let totalKm = 0;
  let dayCost = 0;
  let lunchPlaced = false;
  let dinnerPlaced = false;

  function recordStop(
    place: Place,
    kind: ItineraryStop["kind"],
    arrive: number,
    leave: number,
    travelMin: number,
    distanceKm: number,
    hoursVerified: boolean,
  ): void {
    stops.push({
      placeId: place.id,
      arrive: formatMinutesAsTime(arrive),
      leave: formatMinutesAsTime(leave),
      travelFromPrevMin: travelMin,
      distanceFromPrevKm: distanceKm,
      kind,
      hoursVerified,
    });

    current = leave;
    previous = place;
    totalKm += distanceKm;

    if (!hoursVerified) {
      addHoursWarning(warnings, place);
    }
  }

  function tryInsertMeal(kind: MealKind, window: DayWindow): boolean {
    if (kind === "lunch" ? lunchPlaced : dinnerPlaced) {
      return false;
    }

    const duration = ITINERARY_CONFIG.mealDurationMin;

    if (current > window.end - duration) {
      return false;
    }

    const remainingBudget = dailyBudget - dayCost;

    if (remainingBudget <= 0) {
      return false;
    }

    let best: {
      place: Place;
      arrival: number;
      travelMin: number;
      distanceKm: number;
      cost: number;
      verified: boolean;
    } | null = null;

    for (const food of foodPlaces) {
      if (usedPlaceIds.has(food.id)) {
        continue;
      }

      const cost = getPlaceCost(food, input.people);

      if (cost > remainingBudget) {
        continue;
      }

      const opening = getOpeningInfo(food, dayKey);

      if (!opening.open) {
        continue;
      }

      const travelMin = travelMinutes(previous, food, input.transport);
      let arrival = Math.max(current + travelMin, window.start);

      if (!opening.allDay && opening.openMin !== undefined) {
        arrival = Math.max(arrival, opening.openMin);
      }

      if (arrival + duration > window.end) {
        continue;
      }

      if (arrival + duration > dayEnd) {
        continue;
      }

      if (
        !opening.allDay &&
        opening.closeMin !== undefined &&
        arrival + duration > opening.closeMin
      ) {
        continue;
      }

      const distanceKm = roadDistanceKm(previous, food);

      if (!best || distanceKm < best.distanceKm) {
        best = {
          place: food,
          arrival,
          travelMin,
          distanceKm,
          cost,
          verified: opening.verified,
        };
      }
    }

    if (!best) {
      return false;
    }

    recordStop(
      best.place,
      "meal",
      best.arrival,
      best.arrival + duration,
      best.travelMin,
      best.distanceKm,
      best.verified,
    );

    dayCost += best.cost;
    usedPlaceIds.add(best.place.id);

    if (kind === "lunch") {
      lunchPlaced = true;
    } else {
      dinnerPlaced = true;
    }

    return true;
  }

  function mealNeededBefore(place: Place, window: DayWindow): boolean {
    const duration = getVisitDuration(place);
    const latestArrival = window.end - ITINERARY_CONFIG.mealDurationMin;

    if (current > latestArrival) {
      return false;
    }

    if (current >= window.start) {
      return true;
    }

    const opening = getOpeningInfo(place, dayKey);

    if (!opening.open) {
      return false;
    }

    const travelMin = travelMinutes(previous, place, input.transport);
    let arrival = current + travelMin;

    if (!opening.allDay && opening.openMin !== undefined) {
      arrival = Math.max(arrival, opening.openMin);
    }

    return arrival + duration > latestArrival;
  }

  for (const place of ordered) {
    if (usedPlaceIds.has(place.id)) {
      continue;
    }

    if (mealNeededBefore(place, lunchWindow)) {
      tryInsertMeal("lunch", lunchWindow);
    }

    if (mealNeededBefore(place, dinnerWindow)) {
      tryInsertMeal("dinner", dinnerWindow);
    }

    const opening = getOpeningInfo(place, dayKey);

    if (!opening.open) {
      continue;
    }

    const duration = getVisitDuration(place);
    const travelMin = travelMinutes(previous, place, input.transport);
    const distanceKm = roadDistanceKm(previous, place);
    let arrival = current + travelMin;

    if (!opening.allDay && opening.openMin !== undefined) {
      arrival = Math.max(arrival, opening.openMin);
    }

    if (
      !opening.allDay &&
      opening.closeMin !== undefined &&
      arrival + duration > opening.closeMin
    ) {
      continue;
    }

    if (arrival + duration > dayEnd) {
      continue;
    }

    const cost = getPlaceCost(place, input.people);

    if (dayCost + cost > dailyBudget) {
      continue;
    }

    recordStop(
      place,
      "attraction",
      arrival,
      arrival + duration,
      travelMin,
      distanceKm,
      opening.verified,
    );

    dayCost += cost;
    usedPlaceIds.add(place.id);
  }

  if (!lunchPlaced) {
    tryInsertMeal("lunch", lunchWindow);
  }

  if (!dinnerPlaced) {
    tryInsertMeal("dinner", dinnerWindow);
  }

  return {
    day: dayNumber,
    date,
    stops,
    totalKm,
  };
}
