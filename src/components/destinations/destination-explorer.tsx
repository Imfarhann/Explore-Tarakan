import { Compass, SearchX } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import {
  isDestinationCategory,
  type DestinationCategory,
} from "@/lib/categories";
import {
  filterPlaces,
  getPublishedAttractions,
  normalizeSearchQuery,
} from "@/lib/places";
import { CategoryFilter } from "./category-filter";
import { DestinationCard } from "./destination-card";
import { DestinationSearchForm } from "./search-form";

type DestinationExplorerProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export async function DestinationExplorer({
  params,
  searchParams,
}: DestinationExplorerProps) {
  const [{ locale }, rawSearchParams] = await Promise.all([
    params,
    searchParams,
  ]);
  const t = await getTranslations({ locale, namespace: "Destinations" });
  const rawCategory = rawSearchParams.category;
  const categoryValue = Array.isArray(rawCategory)
    ? rawCategory[0]
    : rawCategory;
  const activeCategory: DestinationCategory | "all" = isDestinationCategory(
    categoryValue,
  )
    ? categoryValue
    : "all";
  const query = normalizeSearchQuery(rawSearchParams.q);
  const places = await getPublishedAttractions();
  const filtered = filterPlaces(places, {
    category: activeCategory,
    query,
    locale,
  });
  const hasActiveFilters = activeCategory !== "all" || query.length > 0;
  const hasNoData = places.length === 0;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">
      <div className="rounded-3xl border border-mangrove/10 bg-white/70 p-4 shadow-sm sm:p-5">
        <DestinationSearchForm
          key={`${activeCategory}:${query}`}
          initialQuery={query}
          category={activeCategory}
        />
        <div className="mt-4">
          <CategoryFilter
            activeCategory={activeCategory}
            query={query}
            locale={locale}
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
        <p
          aria-live="polite"
          className="text-sm font-medium text-ink/65"
        >
          {t("resultsCount", { count: filtered.length })}
        </p>

        {hasActiveFilters ? (
          <Link
            href="/destinasi"
            className="text-sm font-semibold text-mangrove underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-mangrove focus-visible:ring-offset-2 focus-visible:ring-offset-cream focus-visible:outline-none"
          >
            {t("empty.reset")}
          </Link>
        ) : null}
      </div>

      {filtered.length > 0 ? (
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((place) => (
            <DestinationCard key={place.id} place={place} locale={locale} />
          ))}
        </div>
      ) : (
        <div className="mt-8 flex flex-col items-center rounded-3xl border border-dashed border-mangrove/20 bg-white/60 px-6 py-14 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-mangrove/10 text-mangrove">
            {hasNoData ? (
              <Compass className="size-6" aria-hidden="true" />
            ) : (
              <SearchX className="size-6" aria-hidden="true" />
            )}
          </span>

          <h2 className="mt-4 font-heading text-xl font-semibold text-ink">
            {hasNoData
              ? t("empty.noDataTitle")
              : t("empty.noResultsTitle")}
          </h2>

          <p className="mt-2 max-w-md text-sm leading-relaxed text-ink/65">
            {hasNoData
              ? t("empty.noDataDescription")
              : t("empty.noResultsDescription")}
          </p>

          {hasActiveFilters ? (
            <Link
              href="/destinasi"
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
