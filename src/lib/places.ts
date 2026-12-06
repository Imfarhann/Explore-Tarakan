import { cache } from "react";
import { haversineKm } from "@/lib/geo";
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase";
import type { MapPlace, Place } from "@/types/place";

const PLACE_COLUMNS = [
  "id",
  "slug",
  "type",
  "category",
  "name_id",
  "name_en",
  "summary_id",
  "summary_en",
  "description_id",
  "description_en",
  "lat",
  "lng",
  "address",
  "price_min",
  "price_max",
  "price_level",
  "opening_hours",
  "visit_duration_min",
  "popularity",
  "tags",
  "tips_id",
  "tips_en",
  "cover_image",
  "gallery",
  "maps_url",
  "is_published",
  "updated_at",
].join(", ");

const MAP_PLACE_COLUMNS = [
  "id",
  "slug",
  "type",
  "category",
  "name_id",
  "name_en",
  "summary_id",
  "summary_en",
  "lat",
  "lng",
  "maps_url",
  "cover_image",
].join(", ");

export type NearestPlace = {
  place: Place;
  distanceKm: number;
};

export type DestinationDetail = {
  place: Place;
  nearest: NearestPlace[];
};

function normalizePlace(row: Place): Place {
  return {
    ...row,
    opening_hours: row.opening_hours ?? {},
    tags: row.tags ?? [],
    gallery: row.gallery ?? [],
  };
}

export const getPublishedAttractions = cache(async (): Promise<Place[]> => {
  if (!isSupabaseConfigured()) {
    return [];
  }

  const supabase = createServerSupabaseClient();
  const { data, error } = await supabase
    .from("places")
    .select(PLACE_COLUMNS)
    .eq("type", "attraction")
    .eq("is_published", true)
    .order("popularity", { ascending: false })
    .order("name_id", { ascending: true });

  if (error) {
    console.error("Failed to load published attractions:", error.message);
    return [];
  }

  return (data as unknown as Place[]).map(normalizePlace);
});

export const getPublishedFood = cache(async (): Promise<Place[]> => {
  if (!isSupabaseConfigured()) {
    return [];
  }

  const supabase = createServerSupabaseClient();
  const { data, error } = await supabase
    .from("places")
    .select(PLACE_COLUMNS)
    .eq("type", "food")
    .eq("is_published", true)
    .order("popularity", { ascending: false })
    .order("name_id", { ascending: true });

  if (error) {
    console.error("Failed to load published food places:", error.message);
    return [];
  }

  return (data as unknown as Place[]).map(normalizePlace);
});

export const getPublishedLodging = cache(async (): Promise<Place[]> => {
  if (!isSupabaseConfigured()) {
    return [];
  }

  const supabase = createServerSupabaseClient();
  const { data, error } = await supabase
    .from("places")
    .select(PLACE_COLUMNS)
    .eq("type", "lodging")
    .eq("is_published", true)
    .order("popularity", { ascending: false })
    .order("name_id", { ascending: true });

  if (error) {
    console.error("Failed to load published lodging:", error.message);
    return [];
  }

  return (data as unknown as Place[]).map(normalizePlace);
});

export const getPublishedPlacesByIds = cache(
  async (ids: string[]): Promise<Place[]> => {
    if (!isSupabaseConfigured() || ids.length === 0) {
      return [];
    }

    const supabase = createServerSupabaseClient();
    const { data, error } = await supabase
      .from("places")
      .select(PLACE_COLUMNS)
      .in("id", ids)
      .eq("is_published", true);

    if (error) {
      console.error("Failed to load related places:", error.message);
      return [];
    }

    const byId = new Map(
      (data as unknown as Place[])
        .map(normalizePlace)
        .map((place) => [place.id, place]),
    );

    return ids
      .map((id) => byId.get(id))
      .filter((place): place is Place => Boolean(place));
  },
);

function getNearestPlaces(
  places: Place[],
  place: Place,
  limit = 3,
): NearestPlace[] {
  return places
    .filter((item) => item.id !== place.id)
    .map((item) => ({
      place: item,
      distanceKm: haversineKm(place, item),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit);
}

export function hasValidCoordinates(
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

export const getMapPlaces = cache(async (): Promise<MapPlace[]> => {
  if (!isSupabaseConfigured()) {
    return [];
  }

  const supabase = createServerSupabaseClient();
  const { data, error } = await supabase
    .from("places")
    .select(MAP_PLACE_COLUMNS)
    .in("type", ["attraction", "food"])
    .eq("is_published", true)
    .order("popularity", { ascending: false })
    .order("name_id", { ascending: true });

  if (error) {
    console.error("Failed to load map places:", error.message);
    return [];
  }

  return (data as unknown as MapPlace[]).filter((place) =>
    hasValidCoordinates(place.lat, place.lng),
  );
});

export const getDestinationDetail = cache(
  async (slug: string): Promise<DestinationDetail | null> => {
    const places = await getPublishedAttractions();
    const place = places.find((item) => item.slug === slug);

    if (!place) {
      return null;
    }

    return { place, nearest: getNearestPlaces(places, place) };
  },
);

export const getFoodDetail = cache(
  async (slug: string): Promise<DestinationDetail | null> => {
    const places = await getPublishedFood();
    const place = places.find((item) => item.slug === slug);

    if (!place) {
      return null;
    }

    return { place, nearest: getNearestPlaces(places, place) };
  },
);

export function normalizeSearchQuery(
  value: string | string[] | undefined,
): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw?.trim().slice(0, 100) ?? "";
}

type FilterPlacesOptions = {
  category?: string;
  priceLevel?: 1 | 2 | 3;
  query?: string;
  locale: string;
};

export function filterPlaces(
  places: Place[],
  options: FilterPlacesOptions,
): Place[] {
  const query = options.query?.toLocaleLowerCase(options.locale) ?? "";

  return places.filter((place) => {
    if (
      options.category &&
      options.category !== "all" &&
      place.category !== options.category
    ) {
      return false;
    }

    if (
      options.priceLevel !== undefined &&
      place.price_level !== options.priceLevel
    ) {
      return false;
    }

    if (!query) {
      return true;
    }

    const haystack = [
      place.name_id,
      place.name_en,
      place.summary_id,
      place.summary_en,
    ]
      .filter((value): value is string => Boolean(value))
      .join(" ")
      .toLocaleLowerCase(options.locale);

    return haystack.includes(query);
  });
}
