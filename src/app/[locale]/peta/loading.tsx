import { getTranslations } from "next-intl/server";
import { MapPageSkeleton } from "@/components/map/map-skeleton";

export default async function MapLoading() {
  const t = await getTranslations("Map");

  return <MapPageSkeleton label={t("loading")} />;
}
