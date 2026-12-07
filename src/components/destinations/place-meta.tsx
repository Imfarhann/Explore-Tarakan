import { getTranslations } from "next-intl/server";
import { formatCurrency } from "@/lib/format";
import type { OpeningHours, Place } from "@/types/place";

const dayOrder = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

function getOpeningHoursEntries(hours: OpeningHours) {
  return dayOrder
    .filter((day) => Object.prototype.hasOwnProperty.call(hours, day))
    .map((day) => [day, hours[day]] as const);
}

type PlaceMetaProps = {
  place: Place;
  locale: string;
};

export async function PriceLabel({ place, locale }: PlaceMetaProps) {
  const t = await getTranslations({ locale, namespace: "Common" });
  const { price_min: min, price_max: max } = place;

  let label: string;

  if (min === 0 && max === 0) {
    label = t("free");
  } else if (min === max) {
    label = formatCurrency(min, locale);
  } else if (min === 0) {
    label = t("priceFrom", { price: formatCurrency(max, locale) });
  } else {
    label = t("priceRange", {
      min: formatCurrency(min, locale),
      max: formatCurrency(max, locale),
    });
  }

  return <>{label}</>;
}

export async function DurationLabel({ place, locale }: PlaceMetaProps) {
  const t = await getTranslations({ locale, namespace: "Common" });

  if (!place.visit_duration_min) {
    return <>{t("unverified")}</>;
  }

  return <>{t("durationMinutes", { count: place.visit_duration_min })}</>;
}

export async function OpeningHoursList({ place, locale }: PlaceMetaProps) {
  const t = await getTranslations({ locale, namespace: "Common" });
  const tDays = await getTranslations({ locale, namespace: "Common.days" });
  const entries = getOpeningHoursEntries(place.opening_hours);

  if (entries.length === 0) {
    return (
      <p className="mt-3 rounded-2xl border border-dashed border-mangrove/20 bg-white/60 px-4 py-3 text-sm text-ink/65">
        {t("unverified")}
      </p>
    );
  }

  return (
    <dl className="mt-3 divide-y divide-mangrove/10 rounded-2xl border border-mangrove/10 bg-white/60 px-4">
      {entries.map(([day, range]) => (
        <div
          key={day}
          className="flex items-center justify-between gap-4 py-2.5 text-sm"
        >
          <dt className="text-ink/70">{tDays(day)}</dt>
          <dd className="font-medium text-ink">
            {range ? `${range[0]}\u2013${range[1]}` : t("closed")}
          </dd>
        </div>
      ))}
    </dl>
  );
}
