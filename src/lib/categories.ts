export const destinationCategories = [
  "alam",
  "sejarah",
  "kuliner",
  "belanja",
  "religi",
  "pulau",
] as const;

export type DestinationCategory = (typeof destinationCategories)[number];

export function isDestinationCategory(
  value: string | undefined,
): value is DestinationCategory {
  return (
    typeof value === "string" &&
    (destinationCategories as readonly string[]).includes(value)
  );
}
