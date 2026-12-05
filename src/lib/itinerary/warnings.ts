import type { ItineraryWarning } from "@/types/itinerary";

export const WARNING_CODES = {
  noMatch: "NO_MATCH",
  notEnoughCandidates: "NOT_ENOUGH_CANDIDATES",
  dayUnderfilled: "DAY_UNDERFILLED",
  hoursUnverified: "HOURS_UNVERIFIED",
  islandFullDay: "ISLAND_FULL_DAY",
} as const;

function paramsKey(
  params: ItineraryWarning["params"],
): string {
  if (!params) {
    return "";
  }

  return Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
}

export function warningKey(warning: ItineraryWarning): string {
  return `${warning.code}|${paramsKey(warning.params)}`;
}

export function addWarning(
  warnings: ItineraryWarning[],
  warning: ItineraryWarning,
): void {
  const key = warningKey(warning);

  if (warnings.some((item) => warningKey(item) === key)) {
    return;
  }

  warnings.push(warning);
}
