import type {
  BudgetTier,
  Interest,
  ItineraryInput,
  Transport,
} from "@/types/itinerary";

const INTEREST_VALUES: Interest[] = [
  "alam",
  "sejarah",
  "kuliner",
  "belanja",
  "religi",
  "pulau",
];

const BUDGET_VALUES: BudgetTier[] = ["hemat", "sedang", "bebas"];

const TRANSPORT_VALUES: Transport[] = ["motor", "mobil", "online"];

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export const ITINERARY_URL_KEYS = [
  "d",
  "i",
  "b",
  "m",
  "s",
  "p",
  "date",
  "seed",
] as const;

export type ItineraryUrlParams = Record<
  string,
  string | string[] | undefined
>;

export type ItineraryUrlParseResult = {
  ok: boolean;
  input: ItineraryInput;
};

function isInterest(value: string): value is Interest {
  return (INTEREST_VALUES as string[]).includes(value);
}

function isBudget(value: string): value is BudgetTier {
  return (BUDGET_VALUES as string[]).includes(value);
}

function isTransport(value: string): value is Transport {
  return (TRANSPORT_VALUES as string[]).includes(value);
}

function firstValue(
  value: string | string[] | undefined,
): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function isValidDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function getDefaultItineraryInput(): ItineraryInput {
  return {
    days: 1,
    interests: ["alam"],
    budget: "sedang",
    transport: "motor",
    startTime: "08:00",
    people: 1,
    seed: 1,
  };
}

export function hasItineraryParams(params: ItineraryUrlParams): boolean {
  return ITINERARY_URL_KEYS.some((key) => {
    const value = params[key];

    if (Array.isArray(value)) {
      return value.some((entry) => entry.length > 0);
    }

    return typeof value === "string" && value.length > 0;
  });
}

function parseDays(value: string | undefined): 1 | 2 | 3 | null {
  if (value === undefined) {
    return null;
  }

  const trimmed = value.trim();

  if (trimmed !== "1" && trimmed !== "2" && trimmed !== "3") {
    return null;
  }

  return Number(trimmed) as 1 | 2 | 3;
}

function parseInterests(
  value: string | string[] | undefined,
): Interest[] | null {
  if (value === undefined) {
    return null;
  }

  const entries = Array.isArray(value) ? value : [value];
  const tokens = entries
    .flatMap((entry) => entry.split(","))
    .map((entry) => entry.trim().toLowerCase())
    .filter((entry) => entry.length > 0);

  if (tokens.length === 0) {
    return null;
  }

  const interests: Interest[] = [];

  for (const token of tokens) {
    if (!isInterest(token)) {
      return null;
    }

    if (!interests.includes(token)) {
      interests.push(token);
    }
  }

  return interests.length > 0 ? interests : null;
}

function parseBudget(value: string | undefined): BudgetTier | null {
  if (value === undefined) {
    return null;
  }

  const trimmed = value.trim();

  return isBudget(trimmed) ? trimmed : null;
}

function parseTransport(value: string | undefined): Transport | null {
  if (value === undefined) {
    return null;
  }

  const trimmed = value.trim();

  return isTransport(trimmed) ? trimmed : null;
}

function parseStartTime(value: string | undefined): string | null {
  if (value === undefined) {
    return null;
  }

  const trimmed = value.trim();

  return TIME_PATTERN.test(trimmed) ? trimmed : null;
}

function parseOptionalPositiveInt(
  value: string | undefined,
): { valid: boolean; value?: number } {
  if (value === undefined) {
    return { valid: true };
  }

  const trimmed = value.trim();

  if (trimmed.length === 0) {
    return { valid: true };
  }

  const parsed = Number(trimmed);

  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 99) {
    return { valid: false };
  }

  return { valid: true, value: parsed };
}

function parseOptionalDate(
  value: string | undefined,
): { valid: boolean; value?: string } {
  if (value === undefined) {
    return { valid: true };
  }

  const trimmed = value.trim();

  if (trimmed.length === 0) {
    return { valid: true };
  }

  if (!isValidDate(trimmed)) {
    return { valid: false };
  }

  return { valid: true, value: trimmed };
}

function parseOptionalSeed(
  value: string | undefined,
): { valid: boolean; value?: number } {
  if (value === undefined) {
    return { valid: true };
  }

  const trimmed = value.trim();

  if (trimmed.length === 0) {
    return { valid: true };
  }

  const parsed = Number(trimmed);

  if (!Number.isInteger(parsed)) {
    return { valid: false };
  }

  return { valid: true, value: parsed };
}

export function parseItinerarySearchParams(
  params: ItineraryUrlParams,
): ItineraryUrlParseResult {
  const defaults = getDefaultItineraryInput();

  const days = parseDays(firstValue(params.d));
  const interests = parseInterests(params.i);
  const budget = parseBudget(firstValue(params.b));
  const transport = parseTransport(firstValue(params.m));
  const startTime = parseStartTime(firstValue(params.s));
  const people = parseOptionalPositiveInt(firstValue(params.p));
  const startDate = parseOptionalDate(firstValue(params.date));
  const seed = parseOptionalSeed(firstValue(params.seed));

  const ok =
    days !== null &&
    interests !== null &&
    budget !== null &&
    transport !== null &&
    startTime !== null &&
    people.valid &&
    startDate.valid &&
    seed.valid;

  if (!ok) {
    return { ok: false, input: defaults };
  }

  return {
    ok: true,
    input: {
      days,
      interests,
      budget,
      transport,
      startTime,
      people: people.value ?? defaults.people,
      seed: seed.value ?? defaults.seed,
      startDate: startDate.value,
    },
  };
}

export function toItineraryQuery(
  input: ItineraryInput,
): Record<string, string> {
  const query: Record<string, string> = {
    d: String(input.days),
    i: input.interests.join(","),
    b: input.budget,
    m: input.transport,
    s: input.startTime,
    p: String(input.people ?? 1),
    seed: String(input.seed ?? 1),
  };

  if (input.startDate) {
    query.date = input.startDate;
  }

  return query;
}

export function toItinerarySearchString(input: ItineraryInput): string {
  return new URLSearchParams(toItineraryQuery(input)).toString();
}
