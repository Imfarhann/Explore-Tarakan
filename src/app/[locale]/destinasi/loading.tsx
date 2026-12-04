import { getTranslations } from "next-intl/server";
import { DestinationsPageSkeleton } from "@/components/destinations/destination-skeletons";

export default async function DestinationsLoading() {
  const t = await getTranslations("Destinations");

  return <DestinationsPageSkeleton label={t("loading")} />;
}
