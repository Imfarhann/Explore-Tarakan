import { ITINERARY_CONFIG } from "./config";
import { roadDistanceKm, type Coordinate } from "./haversine";
import { shuffled, type RandomSource } from "./random";
import type { Place } from "@/types/place";

export function isIslandPlace(place: Place): boolean {
  return place.tags.some(
    (tag) => tag.trim().toLocaleLowerCase("id") === ITINERARY_CONFIG.islandTag,
  );
}

function nearestCentroidIndex(
  place: Place,
  centroids: Coordinate[],
): number {
  let bestIndex = 0;
  let bestDistance = Number.POSITIVE_INFINITY;

  centroids.forEach((centroid, index) => {
    const distance = roadDistanceKm(centroid, place);

    if (distance < bestDistance) {
      bestDistance = distance;
      bestIndex = index;
    }
  });

  return bestIndex;
}

function clusterPlaces(
  places: Place[],
  clusterCount: number,
  random: RandomSource,
): Place[][] {
  const count = Math.min(clusterCount, places.length);

  if (count <= 0) {
    return [];
  }

  const centroids = shuffled(places, random)
    .slice(0, count)
    .map((place) => ({ lat: place.lat, lng: place.lng }));

  const assignments = new Array<number>(places.length).fill(0);

  for (
    let iteration = 0;
    iteration < ITINERARY_CONFIG.kMeansIterations;
    iteration += 1
  ) {
    let changed = false;

    places.forEach((place, index) => {
      const next = nearestCentroidIndex(place, centroids);

      if (assignments[index] !== next) {
        assignments[index] = next;
        changed = true;
      }
    });

    centroids.forEach((centroid, clusterIndex) => {
      const members = places.filter(
        (_, index) => assignments[index] === clusterIndex,
      );

      if (members.length === 0) {
        return;
      }

      centroid.lat =
        members.reduce((sum, place) => sum + place.lat, 0) / members.length;
      centroid.lng =
        members.reduce((sum, place) => sum + place.lng, 0) / members.length;
    });

    if (!changed) {
      break;
    }
  }

  const clusters = Array.from(
    { length: count },
    (): Place[] => [],
  );

  places.forEach((place, index) => {
    clusters[assignments[index]].push(place);
  });

  return clusters.filter((cluster) => cluster.length > 0);
}

export function groupCandidates(
  candidates: Place[],
  dayCount: number,
  random: RandomSource,
): Place[][] {
  const islands = candidates.filter(isIslandPlace);
  const regular = candidates.filter((place) => !isIslandPlace(place));
  const groups: Place[][] = [];

  for (const island of islands.slice(0, dayCount)) {
    groups.push([island]);
  }

  const remainingDays = dayCount - groups.length;

  if (remainingDays > 0 && regular.length > 0) {
    const pool = regular.slice(
      0,
      remainingDays * ITINERARY_CONFIG.maxAttractionsPerDay,
    );
    groups.push(...clusterPlaces(pool, remainingDays, random));
  }

  while (groups.length < dayCount) {
    groups.push([]);
  }

  return groups.slice(0, dayCount);
}

export function orderByNearestNeighbor(places: Place[]): Place[] {
  const remaining = [...places];
  const ordered: Place[] = [];
  let current: Coordinate = ITINERARY_CONFIG.cityCenter;

  while (remaining.length > 0) {
    let bestIndex = 0;
    let bestDistance = Number.POSITIVE_INFINITY;

    remaining.forEach((place, index) => {
      const distance = roadDistanceKm(current, place);

      if (distance < bestDistance) {
        bestDistance = distance;
        bestIndex = index;
      }
    });

    const [next] = remaining.splice(bestIndex, 1);
    ordered.push(next);
    current = next;
  }

  return ordered;
}
