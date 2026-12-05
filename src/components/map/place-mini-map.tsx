"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import type { MapPlace } from "@/types/place";
import { MapSkeleton } from "./map-skeleton";

const MiniMapCanvas = dynamic(() => import("./mini-map-canvas"), {
  ssr: false,
  loading: () => <MapSkeleton />,
});

type PlaceMiniMapProps = {
  place: Pick<
    MapPlace,
    "slug" | "category" | "name_id" | "name_en" | "lat" | "lng"
  >;
  locale: string;
};

export function PlaceMiniMap({ place, locale }: PlaceMiniMapProps) {
  const t = useTranslations("Map");

  return (
    <div
      role="region"
      aria-label={t("miniMap.label")}
      className="h-56 overflow-hidden rounded-2xl border border-mangrove/10 bg-mangrove/5 sm:h-64"
    >
      <MiniMapCanvas place={place} locale={locale} />
    </div>
  );
}
