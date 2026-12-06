"use client";

import dynamic from "next/dynamic";
import { MapSkeleton } from "@/components/map/map-skeleton";
import type { ItineraryMapDay } from "./itinerary-map-canvas";

const ItineraryMapCanvas = dynamic(() => import("./itinerary-map-canvas"), {
  ssr: false,
  loading: () => <MapSkeleton />,
});

export function ItineraryMap({
  days,
  label,
}: {
  days: ItineraryMapDay[];
  label: string;
}) {
  return (
    <div
      role="region"
      aria-label={label}
      className="h-72 w-full overflow-hidden rounded-2xl border border-mangrove/10 bg-mangrove/5 sm:h-80"
    >
      <ItineraryMapCanvas days={days} />
    </div>
  );
}
