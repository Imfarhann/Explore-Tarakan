export type Interest =
  | "alam"
  | "sejarah"
  | "kuliner"
  | "belanja"
  | "religi"
  | "pulau";

export type BudgetTier = "hemat" | "sedang" | "bebas";

export type Transport = "motor" | "mobil" | "online";

export type ItineraryStatus = "ok" | "no_match" | "partial";

export interface ItineraryInput {
  days: 1 | 2 | 3;
  interests: Interest[];
  budget: BudgetTier;
  transport: Transport;
  startTime: string;
  people?: number;
  seed?: number;
  startDate?: string;
}

export interface NormalizedItineraryInput
  extends Omit<
    ItineraryInput,
    "days" | "people" | "seed" | "startDate" | "startTime"
  > {
  days: 1 | 2 | 3;
  people: number;
  seed: number;
  startTime: string;
  startDate: string;
}

export interface ItineraryStop {
  placeId: string;
  arrive: string;
  leave: string;
  travelFromPrevMin: number;
  distanceFromPrevKm: number;
  kind: "attraction" | "meal";
  hoursVerified: boolean;
}

export interface ItineraryDay {
  day: number;
  date: string;
  stops: ItineraryStop[];
  totalKm: number;
}

export interface ItineraryWarning {
  code: string;
  params?: Record<string, string | number>;
}

export interface ItineraryResult {
  days: ItineraryDay[];
  warnings: ItineraryWarning[];
  status: ItineraryStatus;
}

export interface ItineraryRecord {
  id: string;
  params: ItineraryInput;
  result: ItineraryResult;
  created_at: string;
}
