import { getTranslations } from "next-intl/server";
import { PracticalSkeleton } from "@/components/practical/practical-skeleton";

export default async function PracticalLoading() {
  const t = await getTranslations("Practical");

  return <PracticalSkeleton label={t("loading")} />;
}
