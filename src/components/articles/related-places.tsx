import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { CategoryBadge } from "@/components/destinations/category-badge";
import { Link } from "@/i18n/navigation";
import { pickLocalized } from "@/lib/localized";
import { getPlaceHref } from "@/lib/place-links";
import type { Place } from "@/types/place";

type RelatedPlacesProps = {
  places: Place[];
  locale: string;
};

export async function RelatedPlaces({ places, locale }: RelatedPlacesProps) {
  if (places.length === 0) {
    return null;
  }

  const t = await getTranslations({ locale, namespace: "Articles" });

  return (
    <section className="mt-10 rounded-3xl border border-mangrove/10 bg-white/60 p-5 shadow-sm sm:p-6">
      <h2 className="font-heading text-xl font-bold text-ink">
        {t("relatedTitle")}
      </h2>
      <p className="mt-1 text-sm leading-relaxed text-ink/60">
        {t("relatedDescription")}
      </p>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {places.map((place) => {
          const name =
            pickLocalized(place.name_id, place.name_en, locale) || place.slug;

          return (
            <li key={place.id}>
              <Link
                href={getPlaceHref(place)}
                className="flex h-full items-center justify-between gap-3 rounded-2xl border border-mangrove/10 bg-white p-4 transition-colors hover:border-mangrove/25 hover:bg-mangrove/5 focus-visible:ring-2 focus-visible:ring-mangrove focus-visible:ring-offset-2 focus-visible:ring-offset-cream focus-visible:outline-none"
              >
                <span className="min-w-0">
                  <CategoryBadge category={place.category} locale={locale} />
                  <span className="mt-1.5 block truncate font-heading text-sm font-semibold text-ink">
                    {name}
                  </span>
                </span>
                <ArrowRight
                  className="size-4 shrink-0 text-mangrove"
                  aria-hidden="true"
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
