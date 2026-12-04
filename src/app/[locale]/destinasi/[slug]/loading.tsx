import { getTranslations } from "next-intl/server";
import { DestinationDetailSkeleton } from "@/components/destinations/destination-skeletons";

export default async function DestinationDetailLoading() {
  const t = await getTranslations("DestinationDetail");

  return <DestinationDetailSkeleton label={t("loading")} />;
}
