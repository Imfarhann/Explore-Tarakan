import { ArrowRight, Clock, Ticket } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { pickLocalized } from "@/lib/localized";
import type { Place } from "@/types/place";
import { CategoryBadge } from "./category-badge";
import { PlaceImage } from "./place-image";
import { DurationLabel, PriceLabel } from "./place-meta";

type DestinationCardProps = {
  place: Place;
  locale: string;
  sizes?: string;
};

export async function DestinationCard({
  place,
  locale,
  sizes,
}: DestinationCardProps) {
  const t = await getTranslations({ locale, namespace: "Destinations" });
  const name =
    pickLocalized(place.name_id, place.name_en, locale) || place.slug;
  const summary = pickLocalized(place.summary_id, place.summary_en, locale);

  return (
    <article className="h-full">
      <Link
        href={`/destinasi/${place.slug}`}
        className="group flex h-full flex-col overflow-hidden rounded-2xl border border-mangrove/10 bg-white shadow-sm transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:ring-mangrove focus-visible:ring-offset-2 focus-visible:ring-offset-cream focus-visible:outline-none"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-mangrove/10">
          <PlaceImage
            src={place.cover_image}
            alt={name}
            sizes={sizes}
            className="transition-transform duration-500 group-hover:scale-105"
          />
        </div>

        <div className="flex flex-1 flex-col p-4 sm:p-5">
          <CategoryBadge category={place.category} locale={locale} />

          <h2 className="mt-3 font-heading text-lg leading-snug font-semibold text-ink">
            {name}
          </h2>

          {summary ? (
            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink/70">
              {summary}
            </p>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-mangrove/10 pt-3 text-xs text-ink/65">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5 text-crab" aria-hidden="true" />
              <DurationLabel place={place} locale={locale} />
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Ticket className="size-3.5 text-crab" aria-hidden="true" />
              <PriceLabel place={place} locale={locale} />
            </span>
          </div>

          <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-mangrove">
            {t("card.viewDetail")}
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </div>
      </Link>
    </article>
  );
}
