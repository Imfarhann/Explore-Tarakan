import { getTranslations } from "next-intl/server";
import { isDestinationCategory, isFoodCategory } from "@/lib/categories";

type CategoryBadgeProps = {
  category: string;
  locale: string;
};

export async function CategoryBadge({ category, locale }: CategoryBadgeProps) {
  const t = await getTranslations({
    locale,
    namespace: "Common.categories",
  });
  const label =
    isDestinationCategory(category) || isFoodCategory(category)
      ? t(category)
      : category;

  return (
    <span className="inline-flex items-center rounded-full bg-leaf/15 px-2.5 py-1 text-xs font-semibold text-mangrove">
      {label}
    </span>
  );
}
