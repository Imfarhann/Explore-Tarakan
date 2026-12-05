"use client";

import "leaflet/dist/leaflet.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.Default.css";

import { useMemo } from "react";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  ZoomControl,
} from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { isMapCategory } from "@/lib/categories";
import { pickLocalized } from "@/lib/localized";
import type { MapPlace } from "@/types/place";
import {
  configureDefaultLeafletIcon,
  createCategoryIcon,
} from "./leaflet-icons";

configureDefaultLeafletIcon();

const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

type MapCanvasProps = {
  places: MapPlace[];
  locale: string;
  center: [number, number];
};

function getDetailHref(place: MapPlace): string {
  return place.type === "food"
    ? `/kuliner/${place.slug}`
    : `/destinasi/${place.slug}`;
}

export default function MapCanvas({
  places,
  locale,
  center,
}: MapCanvasProps) {
  const t = useTranslations("Map");
  const tCategory = useTranslations("Common.categories");

  const icons = useMemo(() => {
    const map = new Map<string, ReturnType<typeof createCategoryIcon>>();

    for (const place of places) {
      if (!map.has(place.category)) {
        map.set(place.category, createCategoryIcon(place.category));
      }
    }

    return map;
  }, [places]);

  return (
    <div
      role="region"
      aria-label={t("mapLabel")}
      className="h-full w-full"
    >
      <MapContainer
        center={center}
        zoom={12}
        minZoom={9}
        scrollWheelZoom
        zoomControl={false}
        className="h-full w-full"
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution={OSM_ATTRIBUTION}
          maxZoom={19}
        />

        <ZoomControl
          position="bottomright"
          zoomInTitle={t("zoomIn")}
          zoomOutTitle={t("zoomOut")}
        />

        <MarkerClusterGroup chunkedLoading>
          {places.map((place) => {
            const name =
              pickLocalized(place.name_id, place.name_en, locale) ||
              place.slug;
            const summary = pickLocalized(
              place.summary_id,
              place.summary_en,
              locale,
            );
            const categoryLabel = isMapCategory(place.category)
              ? tCategory(place.category)
              : place.category;

            return (
              <Marker
                key={place.id}
                position={[place.lat, place.lng]}
                icon={
                  icons.get(place.category) ??
                  createCategoryIcon(place.category)
                }
                title={name}
              >
                <Popup maxWidth={280} minWidth={220}>
                  <div className="w-[min(16rem,68vw)]">
                    <span className="inline-flex items-center rounded-full bg-leaf/15 px-2 py-0.5 text-[11px] font-semibold text-mangrove">
                      {categoryLabel}
                    </span>

                    <h3 className="mt-2 font-heading text-base leading-snug font-semibold text-ink">
                      {name}
                    </h3>

                    {summary ? (
                      <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-ink/70">
                        {summary}
                      </p>
                    ) : null}

                    <div className="mt-3 flex flex-col gap-1.5">
                      <Link
                        href={getDetailHref(place)}
                        className="inline-flex min-h-9 items-center justify-center rounded-full bg-mangrove px-3 text-xs font-semibold text-cream transition-colors hover:bg-mangrove/90 focus-visible:ring-2 focus-visible:ring-mangrove focus-visible:ring-offset-2 focus-visible:outline-none"
                      >
                        {t("viewDetail")}
                      </Link>

                      {place.maps_url ? (
                        <a
                          href={place.maps_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-9 items-center justify-center rounded-full border border-mangrove/20 px-3 text-xs font-semibold text-mangrove transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-mangrove focus-visible:ring-offset-2 focus-visible:outline-none"
                        >
                          {t("openMaps")}
                        </a>
                      ) : null}
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MarkerClusterGroup>
      </MapContainer>
    </div>
  );
}
