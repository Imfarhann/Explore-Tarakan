import { getTranslations } from "next-intl/server";
import { ItineraryResultSkeleton } from "@/components/itinerary/itinerary-skeletons";

export default async function ItineraryResultLoading() {
  const t = await getTranslations("Itinerary.skeleton");

  return <ItineraryResultSkeleton label={t("result")} />;
}
