"use client";

import dynamic from "next/dynamic";
import { useMemo, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Mascot } from "@/components/mascot/mascot";
import { isMapCategory, mapCategoryOrder } from "@/lib/categories";
import type { MapPlace } from "@/types/place";
import { MapSkeleton } from "./map-skeleton";

const MapCanvas = dynamic(() => import("./map-canvas"), {
  ssr: false,
  loading: () => <MapSkeleton />,
});

const TARAKAN_CENTER: [number, number] = [3.327, 117.577];

type MapExperienceProps = {
  places: MapPlace[];
  locale: string;
};

type FilterChipProps = {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
};

function FilterChip({ active, onClick, children }: FilterChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={
        active
          ? "inline-flex min-h-11 items-center rounded-full border border-mangrove bg-mangrove px-4 text-sm font-semibold text-cream transition-colors focus-visible:ring-2 focus-visible:ring-mangrove focus-visible:ring-offset-2 focus-visible:ring-offset-cream focus-visible:outline-none"
          : "inline-flex min-h-11 items-center rounded-full border border-mangrove/15 bg-white/70 px-4 text-sm font-semibold text-ink/70 transition-colors hover:border-mangrove/30 hover:bg-white hover:text-mangrove focus-visible:ring-2 focus-visible:ring-mangrove focus-visible:ring-offset-2 focus-visible:ring-offset-cream focus-visible:outline-none"
      }
    >
      {children}
    </button>
  );
}

export function MapExperience({ places, locale }: MapExperienceProps) {
  const t = useTranslations("Map");
  const tCategory = useTranslations("Common.categories");
  const [activeCategory, setActiveCategory] = useState("all");

  const availableCategories = useMemo(() => {
    const present = new Set(places.map((place) => place.category));

    return mapCategoryOrder.filter((category) => present.has(category));
  }, [places]);

  const filteredPlaces = useMemo(
    () =>
      activeCategory === "all"
        ? places
        : places.filter((place) => place.category === activeCategory),
    [activeCategory, places],
  );

  const hasPlaces = places.length > 0;
  const hasResults = filteredPlaces.length > 0;

  return (
    <div className="flex h-[calc(100svh-4rem)] min-h-[540px] flex-col">
      <div className="border-b border-mangrove/10 bg-cream px-4 py-3 sm:px-6">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <h1 className="font-heading text-xl font-bold text-ink sm:text-2xl">
              {t("title")}
            </h1>
            <p className="mt-0.5 max-w-xl text-xs text-ink/70 sm:text-sm">
              {t("subtitle")}
            </p>
          </div>

          <Mascot pose="beki-point" size="sm" />
        </div>

        <p
          aria-live="polite"
          className="mt-1 text-xs font-medium text-ink/70"
        >
          {t("resultsCount", { count: filteredPlaces.length })}
        </p>

        {hasPlaces ? (
          <nav
            aria-label={t("filterLabel")}
            className="mt-3 flex flex-wrap gap-2"
          >
            <FilterChip
              active={activeCategory === "all"}
              onClick={() => setActiveCategory("all")}
            >
              {t("all")}
            </FilterChip>

            {availableCategories.map((category) => (
              <FilterChip
                key={category}
                active={activeCategory === category}
                onClick={() => setActiveCategory(category)}
              >
                {isMapCategory(category) ? tCategory(category) : category}
              </FilterChip>
            ))}
          </nav>
        ) : null}
      </div>

      <div className="relative min-h-0 flex-1">
        <MapCanvas
          places={filteredPlaces}
          locale={locale}
          center={TARAKAN_CENTER}
        />

        {!hasPlaces || !hasResults ? (
          <div className="pointer-events-none absolute inset-x-4 top-4 z-[500] sm:mx-auto sm:max-w-md">
            <div className="pointer-events-auto rounded-2xl border border-mangrove/10 bg-cream/95 p-4 text-center shadow-md backdrop-blur">
              <p className="font-heading text-sm font-semibold text-ink">
                {hasPlaces
                  ? t("empty.noResultsTitle")
                  : t("empty.noPlacesTitle")}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink/65">
                {hasPlaces
                  ? t("empty.noResultsDescription")
                  : t("empty.noPlacesDescription")}
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
