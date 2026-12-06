import { BedDouble, MapPin, Ticket } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { PriceLabel } from "@/components/destinations/place-meta";
import { pickLocalized } from "@/lib/localized";
import { getGoogleMapsUrl } from "@/lib/maps";
import type { Place } from "@/types/place";

type LodgingCardProps = {
  place: Place;
  locale: string;
};

export async function LodgingCard({ place, locale }: LodgingCardProps) {
  const t = await getTranslations({
    locale,
    namespace: "Practical.lodging",
  });
  const name =
    pickLocalized(place.name_id, place.name_en, locale) || place.slug;
  const address = place.address?.trim();
  const mapsUrl = getGoogleMapsUrl(place, name);

  return (
    <article className="flex h-full flex-col rounded-2xl border border-mangrove/10 bg-white p-4 shadow-sm sm:p-5">
      <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-leaf/15 px-2.5 py-1 text-xs font-semibold text-mangrove">
        <BedDouble className="size-3.5" aria-hidden="true" />
        {t("badge")}
      </span>

      <h3 className="mt-3 font-heading text-lg leading-snug font-semibold text-ink">
        {name}
      </h3>

      {address ? (
        <p className="mt-1.5 flex items-start gap-1.5 text-sm leading-relaxed text-ink/65">
          <MapPin
            className="mt-0.5 size-4 shrink-0 text-mangrove"
            aria-hidden="true"
          />
          <span>{address}</span>
        </p>
      ) : null}

      <p className="mt-2 flex flex-wrap items-center gap-1.5 text-sm text-ink/65">
        <Ticket className="size-4 text-crab" aria-hidden="true" />
        <span className="font-medium text-ink">{t("priceLabel")}:</span>
        <PriceLabel place={place} locale={locale} />
      </p>

      <a
        href={mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-mangrove/20 bg-white px-4 text-sm font-semibold text-mangrove transition-colors hover:bg-mangrove/5 focus-visible:ring-2 focus-visible:ring-mangrove focus-visible:ring-offset-2 focus-visible:ring-offset-cream focus-visible:outline-none"
      >
        <MapPin className="size-4" aria-hidden="true" />
        {t("maps")}
      </a>
    </article>
  );
}
