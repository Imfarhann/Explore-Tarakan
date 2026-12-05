export const destinationCategories = [
  "alam",
  "sejarah",
  "belanja",
  "religi",
  "pulau",
] as const;

export type DestinationCategory = (typeof destinationCategories)[number];

export const foodCategories = [
  "seafood",
  "kepiting",
  "kopi",
  "jajanan",
  "sarapan",
] as const;

export type FoodCategory = (typeof foodCategories)[number];

export const mapCategoryOrder = [
  ...destinationCategories,
  ...foodCategories,
] as const;

export type MapCategory = (typeof mapCategoryOrder)[number];

export function isDestinationCategory(
  value: string | undefined,
): value is DestinationCategory {
  return (
    typeof value === "string" &&
    (destinationCategories as readonly string[]).includes(value)
  );
}

export function isFoodCategory(
  value: string | undefined,
): value is FoodCategory {
  return (
    typeof value === "string" &&
    (foodCategories as readonly string[]).includes(value)
  );
}

export function isMapCategory(value: string | undefined): value is MapCategory {
  return (
    typeof value === "string" &&
    (mapCategoryOrder as readonly string[]).includes(value)
  );
}
