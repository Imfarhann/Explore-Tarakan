import type { Place } from "@/types/place";

type MapsPlace = Pick<Place, "maps_url" | "lat" | "lng">;

export function getGoogleMapsUrl(place: MapsPlace, name: string): string {
  const mapsUrl = place.maps_url?.trim();

  if (mapsUrl) {
    return mapsUrl;
  }

  if (
    Number.isFinite(place.lat) &&
    Number.isFinite(place.lng) &&
    place.lat !== 0 &&
    place.lng !== 0
  ) {
    return `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`;
  }

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}`;
}
