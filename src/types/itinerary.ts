export type Interest =
  | "alam"
  | "sejarah"
  | "kuliner"
  | "belanja"
  | "religi"
  | "pulau";

export type BudgetTier = "hemat" | "sedang" | "bebas";

export type Transport = "motor" | "mobil" | "online";

export interface ItineraryInput {
  days: 1 | 2 | 3;
  interests: Interest[];
  budget: BudgetTier;
  transport: Transport;
  startTime: string;
  people?: number;
  seed?: number;
}

export interface ItineraryStop {
  placeId: string;
  arrive: string;
  leave: string;
  travelFromPrevMin: number;
  distanceFromPrevKm: number;
  kind: "attraction" | "meal";
}

export interface ItineraryDay {
  day: number;
  stops: ItineraryStop[];
  totalKm: number;
}

export type ItineraryResult = ItineraryDay[];

export interface ItineraryRecord {
  id: string;
  params: ItineraryInput;
  result: ItineraryResult;
  created_at: string;
}
