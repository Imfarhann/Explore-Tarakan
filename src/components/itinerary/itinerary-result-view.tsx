import {
  AlertTriangle,
  ArrowRight,
  Clock,
  MapPin,
  Route,
  Utensils,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { Mascot } from "@/components/mascot/mascot";
import { SpeechBubble } from "@/components/mascot/speech-bubble";
import { isValidCoordinate } from "@/lib/itinerary/haversine";
import { toItineraryQuery } from "@/lib/itinerary/url";
import { pickLocalized } from "@/lib/localized";
import { getPlaceHref } from "@/lib/place-links";
import type {
  ItineraryInput,
  ItineraryResult,
  ItineraryWarning,
} from "@/types/itinerary";
import type { Place } from "@/types/place";
import { ItineraryActions } from "./itinerary-actions";
import type {
  ItineraryMapDay,
  ItineraryMapPoint,
} from "./itinerary-map-canvas";
import { ItineraryMap } from "./itinerary-map";

const DAY_COLORS = ["#1F5E3B", "#F28C28", "#0C4A6E"];

const KNOWN_CATEGORIES = new Set([
  "alam",
  "sejarah",
  "kuliner",
  "belanja",
  "religi",
  "pulau",
  "seafood",
  "kepiting",
  "kopi",
  "jajanan",
  "sarapan",
]);

function formatDayDate(date: string, locale: string): string {
  const [year, month, day] = date.split("-").map(Number);

  if (!year || !month || !day) {
    return date;
  }

  return new Intl.DateTimeFormat(locale === "en" ? "en-US" : "id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Makassar",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

function getMapsUrl(place: Place, name: string): string {
  if (place.maps_url) {
    return place.maps_url;
  }

  if (isValidCoordinate(place.lat, place.lng)) {
    return `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`;
  }

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}`;
}

type ItineraryResultViewProps = {
  locale: string;
  input: ItineraryInput;
  result: ItineraryResult;
  places: Place[];
};

export async function ItineraryResultView({
  locale,
  input,
  result,
  places,
}: ItineraryResultViewProps) {
  const t = await getTranslations({ locale, namespace: "Itinerary.result" });
  const tLabels = await getTranslations({
    locale,
    namespace: "Itinerary.labels",
  });
  const tCategory = await getTranslations({
    locale,
    namespace: "Common.categories",
  });
  const tMascot = await getTranslations({
    locale,
    namespace: "Mascot",
  });

  const placeMap = new Map(places.map((place) => [place.id, place]));

  function resolveName(place: Place): string {
    return (
      pickLocalized(place.name_id, place.name_en, locale) || place.slug
    );
  }

  function categoryLabel(category: string): string {
    return KNOWN_CATEGORIES.has(category)
      ? tCategory(category)
      : category;
  }

  function translateWarning(warning: ItineraryWarning): string {
    switch (warning.code) {
      case "NO_MATCH":
        return t("warnings.NO_MATCH");
      case "NOT_ENOUGH_CANDIDATES":
        return t("warnings.NOT_ENOUGH_CANDIDATES");
      case "DAY_UNDERFILLED": {
        const day = Number(warning.params?.day ?? 0);
        const count = Number(warning.params?.count ?? 0);
        return t("warnings.DAY_UNDERFILLED", { day, count });
      }
      case "HOURS_UNVERIFIED": {
        const placeId = String(warning.params?.placeId ?? "");
        const place = placeMap.get(placeId);
        const placeName = place ? resolveName(place) : placeId;
        return t("warnings.HOURS_UNVERIFIED", { place: placeName });
      }
      case "ISLAND_FULL_DAY":
        return t("warnings.ISLAND_FULL_DAY");
      default:
        return warning.code;
    }
  }

  const interestsLabel = input.interests
    .map((interest) => categoryLabel(interest))
    .join(", ");

  const firstDate = result.days[0]?.date ?? input.startDate;
  const warnings = result.warnings.map(translateWarning);

  const mapDays: ItineraryMapDay[] = result.days
    .map((day) => {
      const points = day.stops
        .map((stop, index): ItineraryMapPoint | null => {
          const place = placeMap.get(stop.placeId);

          if (!place || !isValidCoordinate(place.lat, place.lng)) {
            return null;
          }

          return {
            lat: place.lat,
            lng: place.lng,
            order: index + 1,
            label: resolveName(place),
          };
        })
        .filter((point): point is ItineraryMapPoint => point !== null);

      return {
        day: day.day,
        color: DAY_COLORS[(day.day - 1) % DAY_COLORS.length],
        points,
      };
    })
    .filter((day) => day.points.length > 0);

  const hasStops = result.days.some((day) => day.stops.length > 0);
  const showEmpty = result.status === "no_match" || !hasStops;

  let firstMealKey: string | null = null;

  for (const day of result.days) {
    const mealIndex = day.stops.findIndex((stop) => stop.kind === "meal");

    if (mealIndex !== -1) {
      firstMealKey = `${day.day}-${mealIndex}`;
      break;
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-16 sm:px-6">
      <header className="pt-12 sm:pt-16">
        <span className="inline-flex items-center rounded-full border border-mangrove/15 bg-white/70 px-3 py-1.5 text-xs font-semibold tracking-wider text-mangrove uppercase">
          {t("badge")}
        </span>
        <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          {t("title")}
        </h1>

        <div className="mt-4 flex flex-wrap gap-2">
          <SummaryChip>{t("summary.days", { count: input.days })}</SummaryChip>
          {firstDate ? (
            <SummaryChip>
              {t("summary.date", {
                value: formatDayDate(firstDate, locale),
              })}
            </SummaryChip>
          ) : null}
          <SummaryChip>
            {t("summary.interests", { value: interestsLabel })}
          </SummaryChip>
          <SummaryChip>
            {t("summary.budget", {
              value: tLabels(`budget.${input.budget}`),
            })}
          </SummaryChip>
          <SummaryChip>
            {t("summary.transport", {
              value: tLabels(`transport.${input.transport}`),
            })}
          </SummaryChip>
          <SummaryChip>
            {t("summary.startTime", { value: input.startTime })}
          </SummaryChip>
          <SummaryChip>
            {t("summary.people", { count: input.people ?? 1 })}
          </SummaryChip>
        </div>

        {!showEmpty ? (
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Mascot pose="beki-point" size="sm" />
            <SpeechBubble className="max-w-sm">
              {tMascot("speech.itinerary")}
            </SpeechBubble>
          </div>
        ) : null}
      </header>

      <div className="mt-6">
        <ItineraryActions input={input} />
      </div>

      <p
        className="mt-4 text-sm font-medium text-ink/70"
        aria-live="polite"
      >
        {t(`status.${result.status}`)}
      </p>

      {warnings.length > 0 ? (
        <div className="mt-4 rounded-2xl border border-crab/25 bg-crab/10 p-4">
          <ul className="space-y-2 text-sm leading-relaxed text-ink/80">
            {warnings.map((warning, index) => (
              <li
                key={`${warning}-${index}`}
                className="flex items-start gap-2"
              >
                <AlertTriangle
                  className="mt-0.5 size-4 shrink-0 text-crab"
                  aria-hidden="true"
                />
                <span>{warning}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {showEmpty ? (
        <div className="mt-8 flex flex-col items-center rounded-3xl border border-dashed border-mangrove/20 bg-white/60 px-6 py-14 text-center">
          <Mascot pose="beki-lost" size="sm" />
          <h2 className="mt-4 font-heading text-xl font-semibold text-ink">
            {t("empty.title")}
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-ink/65">
            {t("empty.description")}
          </p>
          <Link
            href={{
              pathname: "/itinerary",
              query: toItineraryQuery(input),
            }}
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-mangrove px-5 text-sm font-semibold text-cream transition-colors hover:bg-mangrove/90 focus-visible:ring-2 focus-visible:ring-mangrove focus-visible:ring-offset-2 focus-visible:ring-offset-cream focus-visible:outline-none"
          >
            {t("empty.changeFilters")}
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-8 space-y-5">
            {result.days.map((day) => (
              <section
                key={day.day}
                className="itinerary-day rounded-3xl border border-mangrove/10 bg-white/60 p-5 shadow-sm"
              >
                <header className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h2 className="font-heading text-xl font-bold text-ink">
                      {t("day.title", { day: day.day })}
                    </h2>
                    <p className="text-sm text-ink/70">
                      {formatDayDate(day.date, locale)}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-mangrove/10 px-3 py-1 text-xs font-semibold text-mangrove">
                    <Route className="size-3.5" aria-hidden="true" />
                    {t("day.totalKm", { km: day.totalKm.toFixed(1) })}
                  </span>
                </header>

                {day.stops.length > 0 ? (
                  <ol className="mt-4 space-y-3">
                    {day.stops.map((stop, index) => {
                      const place = placeMap.get(stop.placeId);
                      const name = place
                        ? resolveName(place)
                        : stop.placeId;
                      const mapsUrl = place
                        ? getMapsUrl(place, name)
                        : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}`;

                      return (
                        <li
                          key={`${stop.placeId}-${index}`}
                          className="itinerary-stop rounded-2xl border border-mangrove/10 bg-white p-4 shadow-sm"
                        >
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="inline-flex items-center gap-1 rounded-full bg-mangrove/10 px-2.5 py-1 font-semibold text-mangrove">
                              <Clock
                                className="size-3.5"
                                aria-hidden="true"
                              />
                              {stop.arrive} – {stop.leave}
                            </span>

                            {place ? (
                              <span className="inline-flex items-center rounded-full bg-leaf/15 px-2.5 py-1 font-semibold text-mangrove">
                                {categoryLabel(place.category)}
                              </span>
                            ) : null}

                            {stop.kind === "meal" ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-crab/15 px-2.5 py-1 font-semibold text-ink">
                                <Utensils
                                  className="size-3.5 text-crab"
                                  aria-hidden="true"
                                />
                                {t("stop.meal")}
                              </span>
                            ) : null}

                            {!stop.hoursVerified ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-ink/5 px-2.5 py-1 font-semibold text-ink/70">
                                <AlertTriangle
                                  className="size-3.5"
                                  aria-hidden="true"
                                />
                                {t("stop.unverified")}
                              </span>
                            ) : null}
                          </div>

                          <h3 className="mt-2 font-heading text-lg leading-snug font-semibold text-ink">
                            {name}
                          </h3>

                          <p className="mt-1 flex items-center gap-1.5 text-xs text-ink/70">
                            <Route
                              className="size-3.5 text-crab"
                              aria-hidden="true"
                            />
                            {t("stop.fromPrevious", {
                              km: stop.distanceFromPrevKm.toFixed(1),
                              minutes: stop.travelFromPrevMin,
                            })}
                          </p>

                          <div className="mt-3 flex flex-wrap gap-2">
                            {place ? (
                              <Link
                                href={getPlaceHref(place)}
                                className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-mangrove px-3 text-xs font-semibold text-cream transition-colors hover:bg-mangrove/90 focus-visible:ring-2 focus-visible:ring-mangrove focus-visible:ring-offset-2 focus-visible:ring-offset-cream focus-visible:outline-none"
                              >
                                {t("stop.detail")}
                                <ArrowRight
                                  className="size-3.5"
                                  aria-hidden="true"
                                />
                              </Link>
                            ) : null}

                            <a
                              href={mapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-mangrove/20 bg-white px-3 text-xs font-semibold text-mangrove transition-colors hover:bg-mangrove/5 focus-visible:ring-2 focus-visible:ring-mangrove focus-visible:ring-offset-2 focus-visible:ring-offset-cream focus-visible:outline-none"
                            >
                              <MapPin
                                className="size-3.5"
                                aria-hidden="true"
                              />
                              {t("stop.maps")}
                            </a>
                          </div>

                          {firstMealKey === `${day.day}-${index}` ? (
                            <div className="mt-3 flex justify-end">
                              <Mascot pose="kiti-happy" size="sm" />
                            </div>
                          ) : null}
                        </li>
                      );
                    })}
                  </ol>
                ) : (
                  <p className="mt-4 rounded-2xl border border-dashed border-mangrove/20 bg-white/60 px-4 py-6 text-center text-sm text-ink/70">
                    {t("day.noStops")}
                  </p>
                )}
              </section>
            ))}
          </div>

          {mapDays.length > 0 ? (
            <section
              data-print-hide
              className="mt-8 print:hidden"
            >
              <h2 className="font-heading text-xl font-bold text-ink">
                {t("map.title")}
              </h2>
              <p className="mt-1 text-sm text-ink/70">
                {t("map.description")}
              </p>
              <div className="mt-3">
                <ItineraryMap days={mapDays} label={t("map.label")} />
              </div>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}

function SummaryChip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-mangrove/15 bg-white/70 px-3 py-1 text-xs font-medium text-ink/70">
      {children}
    </span>
  );
}
