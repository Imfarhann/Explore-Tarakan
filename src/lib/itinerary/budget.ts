import { ITINERARY_CONFIG } from "./config";
import type { BudgetTier } from "@/types/itinerary";
import type { Place } from "@/types/place";

export function getDailyBudgetLimit(
  budget: BudgetTier,
  people: number,
): number {
  const limit = ITINERARY_CONFIG.budgetLimits[budget];

  if (limit === null) {
    return Number.POSITIVE_INFINITY;
  }

  return limit * people;
}

export function getPlaceCost(place: Place, people: number): number {
  const price = Number.isFinite(place.price_max) ? place.price_max : 0;
  return Math.max(0, price) * people;
}
