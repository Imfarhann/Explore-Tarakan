import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { foodCategories, type FoodCategory } from "@/lib/categories";
import { cn } from "@/lib/utils";

type PriceLevel = 1 | 2 | 3;

type FoodFiltersProps = {
  activeCategory: FoodCategory | "all";
  activePrice: PriceLevel | "all";
  query: string;
  locale: string;
};

const priceLevels: { value: PriceLevel; labelKey: string }[] = [
  { value: 1, labelKey: "priceLow" },
  { value: 2, labelKey: "priceMedium" },
  { value: 3, labelKey: "priceHigh" },
];

const chipClass =
  "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-mangrove focus-visible:ring-offset-2 focus-visible:ring-offset-cream focus-visible:outline-none";
const activeChipClass = "border-mangrove bg-mangrove text-cream";
const inactiveChipClass =
  "border-mangrove/15 bg-white/70 text-ink/70 hover:border-mangrove/30 hover:bg-white hover:text-mangrove";

export async function FoodFilters({
  activeCategory,
  activePrice,
  query,
  locale,
}: FoodFiltersProps) {
  const t = await getTranslations({ locale, namespace: "Food" });
  const tCategory = await getTranslations({
    locale,
    namespace: "Common.categories",
  });

  const categories = ["all", ...foodCategories] as const;

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-semibold tracking-wide text-ink/55 uppercase">
          {t("filters.typeLabel")}
        </p>
        <nav
          aria-label={t("filters.typeLabel")}
          className="mt-2 flex flex-wrap gap-2"
        >
          {categories.map((category) => {
            const isActive = category === activeCategory;
            const nextQuery: Record<string, string> = {};

            if (query) {
              nextQuery.q = query;
            }

            if (activePrice !== "all") {
              nextQuery.price = String(activePrice);
            }

            if (category !== "all") {
              nextQuery.category = category;
            }

            return (
              <Link
                key={category}
                href={{ pathname: "/kuliner", query: nextQuery }}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  chipClass,
                  isActive ? activeChipClass : inactiveChipClass,
                )}
              >
                {category === "all"
                  ? t("filters.allTypes")
                  : tCategory(category)}
              </Link>
            );
          })}
        </nav>
      </div>

      <div>
        <p className="text-xs font-semibold tracking-wide text-ink/55 uppercase">
          {t("filters.priceLabel")}
        </p>
        <nav
          aria-label={t("filters.priceLabel")}
          className="mt-2 flex flex-wrap gap-2"
        >
          <Link
            href={{
              pathname: "/kuliner",
              query: {
                ...(activeCategory !== "all"
                  ? { category: activeCategory }
                  : {}),
                ...(query ? { q: query } : {}),
              },
            }}
            aria-current={activePrice === "all" ? "page" : undefined}
            className={cn(
              chipClass,
              activePrice === "all" ? activeChipClass : inactiveChipClass,
            )}
          >
            {t("filters.allPrices")}
          </Link>

          {priceLevels.map(({ value, labelKey }) => {
            const isActive = activePrice === value;
            const nextQuery: Record<string, string> = { price: String(value) };

            if (query) {
              nextQuery.q = query;
            }

            if (activeCategory !== "all") {
              nextQuery.category = activeCategory;
            }

            return (
              <Link
                key={value}
                href={{ pathname: "/kuliner", query: nextQuery }}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  chipClass,
                  isActive ? activeChipClass : inactiveChipClass,
                )}
              >
                {t(labelKey)}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
