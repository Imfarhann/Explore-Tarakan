export function pickLocalized(
  valueId: string | null | undefined,
  valueEn: string | null | undefined,
  locale: string,
): string {
  const primary = locale === "en" ? valueEn : valueId;
  const fallback = locale === "en" ? valueId : valueEn;

  return primary?.trim() || fallback?.trim() || "";
}
