import type { PlaceType } from "@/types/place";

type PlaceLinkTarget = {
  type: PlaceType;
  slug: string;
};

export function getPlaceHref(place: PlaceLinkTarget): string {
  switch (place.type) {
    case "food":
      return `/kuliner/${place.slug}`;
    case "attraction":
      return `/destinasi/${place.slug}`;
    default:
      return "/peta";
  }
}
