import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import {
  destinationCategories,
  type DestinationCategory,
} from "@/lib/categories";
import { cn } from "@/lib/utils";

type CategoryFilterProps = {
  activeCategory: DestinationCategory | "all";
  query: string;
  locale: string;
};

export async function CategoryFilter({
  activeCategory,
  query,
  locale,
}: CategoryFilterProps) {
  const t = await getTranslations({
    locale,
    namespace: "Common.categories",
  });
  const categories = ["all", ...destinationCategories] as const;

  return (
    <nav aria-label={t("label")} className="flex flex-wrap gap-2">
      {categories.map((category) => {
        const isActive = category === activeCategory;
        const nextQuery: Record<string, string> = {};

        if (query) {
          nextQuery.q = query;
        }

        if (category !== "all") {
          nextQuery.category = category;
        }

        return (
          <Link
            key={category}
            href={{ pathname: "/destinasi", query: nextQuery }}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-mangrove focus-visible:ring-offset-2 focus-visible:ring-offset-cream focus-visible:outline-none",
              isActive
                ? "border-mangrove bg-mangrove text-cream"
                : "border-mangrove/15 bg-white/70 text-ink/70 hover:border-mangrove/30 hover:bg-white hover:text-mangrove",
            )}
          >
            {t(category)}
          </Link>
        );
      })}
    </nav>
  );
}
