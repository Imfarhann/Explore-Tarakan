import {
  Clock,
  Lightbulb,
  MapPin,
  Navigation,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { formatDistance } from "@/lib/format";
import { pickLocalized } from "@/lib/localized";
import { getPlaceHref } from "@/lib/place-links";
import { getFoodDetail, hasValidCoordinates } from "@/lib/places";
import { cn } from "@/lib/utils";
import type { Place } from "@/types/place";
import { PlaceMiniMap } from "@/components/map/place-mini-map";
import { CategoryBadge } from "@/components/destinations/category-badge";
import { PlaceImage } from "@/components/destinations/place-image";
import {
  OpeningHoursList,
  PriceLabel,
} from "@/components/destinations/place-meta";

type FoodDetailViewProps = {
  params: Promise<{ locale: string; slug: string }>;
};

function buildMenuHighlights(
  place: Place,
  locale: string,
): { items: string[]; fromTags: boolean } | null {
  const tags = Array.from(
    new Set(place.tags.map((tag) => tag.trim()).filter(Boolean)),
  );

  if (tags.length > 0) {
    return { items: tags.slice(0, 8), fromTags: true };
  }

  const description = pickLocalized(
    place.description_id,
    place.description_en,
    locale,
  );
  const firstParagraph =
    description
      .split(/\n+/)
      .map((part) => part.trim())
      .find(Boolean) ?? "";
  const firstSentence =
    firstParagraph.match(/^[^.!?]*[.!?]?/)?.[0]?.trim() ?? "";

  return firstSentence ? { items: [firstSentence], fromTags: false } : null;
}

export async function FoodDetailView({ params }: FoodDetailViewProps) {
  const { locale, slug } = await params;
  const detail = await getFoodDetail(slug);

  if (!detail) {
    notFound();
  }

  const { place, nearest } = detail;
  const t = await getTranslations({ locale, namespace: "FoodDetail" });

  const name =
    pickLocalized(place.name_id, place.name_en, locale) || place.slug;
  const summary = pickLocalized(place.summary_id, place.summary_en, locale);
  const description = pickLocalized(
    place.description_id,
    place.description_en,
    locale,
  );
  const tips = pickLocalized(place.tips_id, place.tips_en, locale);
  const menu = buildMenuHighlights(place, locale);
  const hasCoordinates = hasValidCoordinates(place.lat, place.lng);
  const images = Array.from(
    new Set(
      [place.cover_image, ...place.gallery].filter(
        (value): value is string => Boolean(value?.trim()),
      ),
    ),
  );

  return (
    <article className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 sm:pb-20">
      <header>
        <CategoryBadge category={place.category} locale={locale} />

        <h1 className="mt-4 font-heading text-3xl leading-tight font-bold text-ink sm:text-4xl">
          {name}
        </h1>

        {summary ? (
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-ink/70 sm:text-lg">
            {summary}
          </p>
        ) : null}

        {place.address ? (
          <p className="mt-4 inline-flex items-start gap-2 text-sm text-ink/65">
            <MapPin
              className="mt-0.5 size-4 shrink-0 text-crab"
              aria-hidden="true"
            />
            <span>{place.address}</span>
          </p>
        ) : null}
      </header>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,0.9fr)]">
        <div className="min-w-0">
          {images.length > 0 ? (
            <section aria-labelledby="gallery-title">
              <h2
                id="gallery-title"
                className="font-heading text-lg font-semibold text-ink"
              >
                {t("galleryTitle")}
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {images.slice(0, 5).map((src, index) => (
                  <div
                    key={`${src}-${index}`}
                    className={cn(
                      "relative overflow-hidden rounded-2xl bg-mangrove/10",
                      index === 0
                        ? "aspect-[16/9] sm:col-span-2"
                        : "aspect-[4/3]",
                    )}
                  >
                    <PlaceImage
                      src={src}
                      alt={name}
                      priority={index === 0}
                      sizes={
                        index === 0
                          ? "(min-width: 1024px) 60vw, 100vw"
                          : "(min-width: 640px) 30vw, 100vw"
                      }
                    />
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {description ? (
            <section className="mt-10" aria-labelledby="about-title">
              <h2
                id="about-title"
                className="font-heading text-lg font-semibold text-ink"
              >
                {t("aboutTitle")}
              </h2>
              <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-ink/75 sm:text-base">
                {description}
              </p>
            </section>
          ) : null}

          {menu ? (
            <section className="mt-10" aria-labelledby="menu-title">
              <h2
                id="menu-title"
                className="flex items-center gap-2 font-heading text-lg font-semibold text-ink"
              >
                <UtensilsCrossed className="size-5 text-crab" aria-hidden="true" />
                {t("menuTitle")}
              </h2>

              {menu.fromTags ? (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {menu.items.map((item) => (
                    <li
                      key={item}
                      className="inline-flex items-center rounded-full border border-crab/25 bg-crab/10 px-3 py-1.5 text-sm font-medium text-ink/80"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm leading-relaxed text-ink/75 sm:text-base">
                  {menu.items[0]}
                </p>
              )}
            </section>
          ) : null}

          {hasCoordinates ? (
            <section className="mt-10" aria-labelledby="location-title">
              <h2
                id="location-title"
                className="flex items-center gap-2 font-heading text-lg font-semibold text-ink"
              >
                <MapPin className="size-5 text-crab" aria-hidden="true" />
                {t("locationTitle")}
              </h2>
              <div className="mt-3">
                <PlaceMiniMap
                  place={{
                    slug: place.slug,
                    category: place.category,
                    name_id: place.name_id,
                    name_en: place.name_en,
                    lat: place.lat,
                    lng: place.lng,
                  }}
                  locale={locale}
                />
              </div>
            </section>
          ) : null}

          {tips ? (
            <section
              className="mt-10 rounded-2xl border border-crab/25 bg-crab/10 p-5"
              aria-labelledby="tips-title"
            >
              <h2
                id="tips-title"
                className="flex items-center gap-2 font-heading text-lg font-semibold text-ink"
              >
                <Lightbulb className="size-5 text-crab" aria-hidden="true" />
                {t("tipsTitle")}
              </h2>
              <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-ink/75">
                {tips}
              </p>
            </section>
          ) : null}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-mangrove/10 bg-white/70 p-5 shadow-sm">
            <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-ink">
              <Clock className="size-4 text-crab" aria-hidden="true" />
              {t("openingHoursTitle")}
            </h2>
            <OpeningHoursList place={place} locale={locale} />

            <div className="mt-5 border-t border-mangrove/10 pt-5">
              <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-ink/55 uppercase">
                <Wallet className="size-3.5 text-crab" aria-hidden="true" />
                {t("priceTitle")}
              </p>
              <p className="mt-1 text-sm font-semibold text-ink">
                <PriceLabel place={place} locale={locale} />
              </p>
            </div>

            {place.maps_url ? (
              <a
                href={place.maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-mangrove px-5 text-sm font-semibold text-cream transition-colors hover:bg-mangrove/90 focus-visible:ring-2 focus-visible:ring-mangrove focus-visible:ring-offset-2 focus-visible:ring-offset-cream focus-visible:outline-none"
              >
                <Navigation className="size-4" aria-hidden="true" />
                {t("mapsButton")}
              </a>
            ) : null}
          </div>
        </aside>
      </div>

      {nearest.length > 0 ? (
        <section className="mt-14" aria-labelledby="nearest-title">
          <h2
            id="nearest-title"
            className="font-heading text-xl font-semibold text-ink"
          >
            {t("nearestTitle")}
          </h2>
          <p className="mt-1 text-sm text-ink/65">{t("nearestDescription")}</p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {nearest.map(({ place: nearbyPlace, distanceKm }) => {
              const nearbyName =
                pickLocalized(
                  nearbyPlace.name_id,
                  nearbyPlace.name_en,
                  locale,
                ) || nearbyPlace.slug;

              return (
                <Link
                  key={nearbyPlace.id}
                  href={getPlaceHref(nearbyPlace)}
                  className="group flex gap-3 rounded-2xl border border-mangrove/10 bg-white p-3 shadow-sm transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:ring-mangrove focus-visible:ring-offset-2 focus-visible:ring-offset-cream focus-visible:outline-none"
                >
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-mangrove/10">
                    <PlaceImage
                      src={nearbyPlace.cover_image}
                      alt={nearbyName}
                      sizes="80px"
                      className="transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="min-w-0">
                    <CategoryBadge
                      category={nearbyPlace.category}
                      locale={locale}
                    />
                    <h3 className="mt-1 line-clamp-2 font-heading text-sm font-semibold text-ink">
                      {nearbyName}
                    </h3>
                    <p className="mt-2 inline-flex items-center gap-1 text-xs text-ink/60">
                      <Navigation
                        className="size-3.5 text-crab"
                        aria-hidden="true"
                      />
                      {t("distanceLabel", {
                        distance: formatDistance(distanceKm, locale),
                      })}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}
    </article>
  );
}
