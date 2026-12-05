import { ITINERARY_CONFIG } from "./config";
import type { Transport } from "@/types/itinerary";

export type Coordinate = {
  lat: number;
  lng: number;
};

function toRadians(value: number): number {
  return (value * Math.PI) / 180;
}

export function haversineKm(a: Coordinate, b: Coordinate): number {
  const latDelta = toRadians(b.lat - a.lat);
  const lngDelta = toRadians(b.lng - a.lng);
  const latA = toRadians(a.lat);
  const latB = toRadians(b.lat);

  const sinLat = Math.sin(latDelta / 2);
  const sinLng = Math.sin(lngDelta / 2);
  const h =
    sinLat * sinLat + Math.cos(latA) * Math.cos(latB) * sinLng * sinLng;

  return (
    2 *
    ITINERARY_CONFIG.earthRadiusKm *
    Math.asin(Math.min(1, Math.sqrt(h)))
  );
}

export function roadDistanceKm(a: Coordinate, b: Coordinate): number {
  return haversineKm(a, b) * ITINERARY_CONFIG.roadFactor;
}

export function travelMinutes(
  a: Coordinate,
  b: Coordinate,
  transport: Transport,
): number {
  const speed = ITINERARY_CONFIG.speedsKmPerHour[transport];
  return Math.ceil((roadDistanceKm(a, b) / speed) * 60);
}

export function isValidCoordinate(
  lat: number | null | undefined,
  lng: number | null | undefined,
): boolean {
  return (
    typeof lat === "number" &&
    typeof lng === "number" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat !== 0 &&
    lng !== 0 &&
    Math.abs(lat) <= 90 &&
    Math.abs(lng) <= 180
  );
}
