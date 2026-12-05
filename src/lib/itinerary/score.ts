import { ITINERARY_CONFIG } from "./config";
import { haversineKm } from "./haversine";
import type { Interest } from "@/types/itinerary";
import type { Place } from "@/types/place";

function normalizeTag(value: string): string {
  return value.trim().toLocaleLowerCase("id");
}

export function getInterestMatch(
  place: Place,
  interests: readonly Interest[],
): number {
  if (interests.length === 0) {
    return 1;
  }

  const tags = new Set(place.tags.map(normalizeTag));
  const matches = interests.filter((interest) =>
    tags.has(normalizeTag(interest)),
  ).length;

  return matches / interests.length;
}

export function getProximityScore(place: Place): number {
  const distance = haversineKm(ITINERARY_CONFIG.cityCenter, place);
  const normalized = distance / ITINERARY_CONFIG.proximityRadiusKm;

  return Math.min(1, Math.max(0, 1 - normalized));
}

export function getPopularityScore(place: Place): number {
  return Math.min(
    1,
    Math.max(0, place.popularity / ITINERARY_CONFIG.popularityMax),
  );
}

export function scorePlace(
  place: Place,
  interests: readonly Interest[],
): number {
  const { interest, popularity, proximity } =
    ITINERARY_CONFIG.scoreWeights;

  return (
    interest * getInterestMatch(place, interests) +
    popularity * getPopularityScore(place) +
    proximity * getProximityScore(place)
  );
}
