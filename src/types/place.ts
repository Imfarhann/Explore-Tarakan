export type PlaceType = "attraction" | "food" | "lodging";

export type DayOfWeek = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export type OpeningRange = [open: string, close: string];

export type OpeningHours = Partial<Record<DayOfWeek, OpeningRange | null>>;

export interface Place {
  id: string;
  slug: string;
  type: PlaceType;
  category: string;
  name_id: string;
  name_en: string;
  summary_id: string | null;
  summary_en: string | null;
  description_id: string | null;
  description_en: string | null;
  lat: number;
  lng: number;
  address: string | null;
  price_min: number;
  price_max: number;
  price_level: 1 | 2 | 3 | null;
  opening_hours: OpeningHours;
  visit_duration_min: number | null;
  popularity: 1 | 2 | 3 | 4 | 5;
  tags: string[];
  tips_id: string | null;
  tips_en: string | null;
  cover_image: string | null;
  gallery: string[];
  maps_url: string | null;
  is_published: boolean;
  updated_at: string;
}

export type PlaceSeed = Omit<Place, "id" | "updated_at">;

export type MapPlace = Pick<
  Place,
  | "id"
  | "slug"
  | "type"
  | "category"
  | "name_id"
  | "name_en"
  | "summary_id"
  | "summary_en"
  | "lat"
  | "lng"
  | "maps_url"
  | "cover_image"
>;
