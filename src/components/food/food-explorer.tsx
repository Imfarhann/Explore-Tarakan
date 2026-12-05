import { SearchX, UtensilsCrossed } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { isFoodCategory, type FoodCategory } from "@/lib/categories";
import {
  filterPlaces,
  getPublishedFood,
  normalizeSearchQuery,
} from "@/lib/places";
import { FoodCard } from "./food-card";
import { FoodFilters } from "./food-filters";
import { FoodSearchForm } from "./food-search-form";

type PriceLevel = 1 | 2 | 3;

type FoodExplorerProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

function parsePriceLevel(
  value: string | string[] | undefined,
): PriceLevel | "all" {
  const raw = Array.isArray(value) ? value[0] : value;

  if (raw === "1" || raw === "2" || raw === "3") {
    return Number(raw) as PriceLevel;
  }

  return "all";
}

export async function FoodExplorer({ params, searchParams }: FoodExplorerProps) {
  const [{ locale }, rawSearchParams] = await Promise.all([
    params,
    searchParams,
  ]);
  const t = await getTranslations({ locale, namespace: "Food" });
  const rawCategory = rawSearchParams.category;
  const categoryValue = Array.isArray(rawCategory)
    ? rawCategory[0]
    : rawCategory;
  const activeCategory: FoodCategory | "all" = isFoodCategory(categoryValue)
    ? categoryValue
    : "all";
  const activePrice = parsePriceLevel(rawSearchParams.price);
  const query = normalizeSearchQuery(rawSearchParams.q);
  const places = await getPublishedFood();
  const filtered = filterPlaces(places, {
    category: activeCategory,
    priceLevel: activePrice === "all" ? undefined : activePrice,
    query,
    locale,
  });
  const hasActiveFilters =
    activeCategory !== "all" || activePrice !== "all" || query.length > 0;
  const hasNoData = places.length === 0;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">
      <div className="rounded-3xl border border-mangrove/10 bg-white/70 p-4 shadow-sm sm:p-5">
        <FoodSearchForm
          key={`${activeCategory}:${activePrice}:${query}`}
          initialQuery={query}
          category={activeCategory}
          price={activePrice === "all" ? "all" : String(activePrice)}
        />
        <div className="mt-4">
          <FoodFilters
            activeCategory={activeCategory}
            activePrice={activePrice}
            query={query}
            locale={locale}
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
        <p aria-live="polite" className="text-sm font-medium text-ink/65">
          {t("resultsCount", { count: filtered.length })}
        </p>

        {hasActiveFilters ? (
          <Link
            href="/kuliner"
            className="text-sm font-semibold text-mangrove underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-mangrove focus-visible:ring-offset-2 focus-visible:ring-offset-cream focus-visible:outline-none"
          >
            {t("empty.reset")}
          </Link>
        ) : null}
      </div>

      {filtered.length > 0 ? (
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((place) => (
            <FoodCard key={place.id} place={place} locale={locale} />
          ))}
        </div>
      ) : (
        <div className="mt-8 flex flex-col items-center rounded-3xl border border-dashed border-mangrove/20 bg-white/60 px-6 py-14 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-mangrove/10 text-mangrove">
            {hasNoData ? (
              <UtensilsCrossed className="size-6" aria-hidden="true" />
            ) : (
              <SearchX className="size-6" aria-hidden="true" />
            )}
          </span>

          <h2 className="mt-4 font-heading text-xl font-semibold text-ink">
            {hasNoData ? t("empty.noDataTitle") : t("empty.noResultsTitle")}
          </h2>

          <p className="mt-2 max-w-md text-sm leading-relaxed text-ink/65">
            {hasNoData
              ? t("empty.noDataDescription")
              : t("empty.noResultsDescription")}
          </p>

          {hasActiveFilters ? (
            <Link
              href="/kuliner"
              className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-mangrove px-5 text-sm font-semibold text-cream transition-colors hover:bg-mangrove/90 focus-visible:ring-2 focus-visible:ring-mangrove focus-visible:ring-offset-2 focus-visible:ring-offset-cream focus-visible:outline-none"
            >
              {t("empty.reset")}
            </Link>
          ) : null}
        </div>
      )}
    </div>
  );
}
