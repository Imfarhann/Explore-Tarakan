import { getTranslations } from "next-intl/server";
import { ItineraryFormSkeleton } from "@/components/itinerary/itinerary-skeletons";

export default async function ItineraryLoading() {
  const t = await getTranslations("Itinerary.skeleton");

  return <ItineraryFormSkeleton label={t("form")} />;
}
