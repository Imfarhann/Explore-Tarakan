import { getTranslations } from "next-intl/server";
import { FoodPageSkeleton } from "@/components/food/food-skeletons";

export default async function FoodLoading() {
  const t = await getTranslations("Food");

  return <FoodPageSkeleton label={t("loading")} />;
}
