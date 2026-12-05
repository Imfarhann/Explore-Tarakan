import { getTranslations } from "next-intl/server";
import { FoodDetailSkeleton } from "@/components/food/food-skeletons";

export default async function FoodDetailLoading() {
  const t = await getTranslations("FoodDetail");

  return <FoodDetailSkeleton label={t("loading")} />;
}
