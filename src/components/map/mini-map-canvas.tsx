"use client";

import "leaflet/dist/leaflet.css";

import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import { useTranslations } from "next-intl";
import { pickLocalized } from "@/lib/localized";
import type { MapPlace } from "@/types/place";
import {
  configureDefaultLeafletIcon,
  createCategoryIcon,
} from "./leaflet-icons";

configureDefaultLeafletIcon();

const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

type MiniMapCanvasProps = {
  place: Pick<
    MapPlace,
    "slug" | "category" | "name_id" | "name_en" | "lat" | "lng"
  >;
  locale: string;
};

export default function MiniMapCanvas({
  place,
  locale,
}: MiniMapCanvasProps) {
  const t = useTranslations("Map");
  const name =
    pickLocalized(place.name_id, place.name_en, locale) || place.slug;

  return (
    <MapContainer
      center={[place.lat, place.lng]}
      zoom={15}
      scrollWheelZoom={false}
      zoomControl={false}
      className="h-full w-full"
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution={OSM_ATTRIBUTION}
        maxZoom={19}
      />

      <Marker
        position={[place.lat, place.lng]}
        icon={createCategoryIcon(place.category)}
        title={name}
      >
        <Popup>
          <span className="text-sm font-semibold text-ink">{name}</span>
          <span className="sr-only">{t("miniMap.label")}</span>
        </Popup>
      </Marker>
    </MapContainer>
  );
}
