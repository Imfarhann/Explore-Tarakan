"use client";

import "leaflet/dist/leaflet.css";

import { divIcon, latLngBounds } from "leaflet";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";

export type ItineraryMapPoint = {
  lat: number;
  lng: number;
  order: number;
  label: string;
};

export type ItineraryMapDay = {
  day: number;
  color: string;
  points: ItineraryMapPoint[];
};

const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

function createNumberIcon(order: number, color: string) {
  return divIcon({
    className: "itinerary-map-marker",
    html: `<span style="display:flex;width:28px;height:28px;align-items:center;justify-content:center;border-radius:9999px;background:${color};border:3px solid #fff;box-shadow:0 1px 5px rgba(27,42,34,0.35);color:#fff;font:600 12px/1 system-ui,sans-serif">${order}</span>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -16],
  });
}

export default function ItineraryMapCanvas({
  days,
}: {
  days: ItineraryMapDay[];
}) {
  const points = days.flatMap((day) =>
    day.points.map((point) => ({ ...point, color: day.color, day: day.day })),
  );

  if (points.length === 0) {
    return null;
  }

  const bounds = latLngBounds(
    points.map((point) => [point.lat, point.lng] as [number, number]),
  );

  return (
    <MapContainer
      bounds={bounds}
      boundsOptions={{ padding: [28, 28] }}
      scrollWheelZoom={false}
      zoomControl
      className="h-full w-full"
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution={OSM_ATTRIBUTION}
        maxZoom={19}
      />

      {points.map((point) => (
        <Marker
          key={`${point.day}-${point.order}`}
          position={[point.lat, point.lng]}
          icon={createNumberIcon(point.order, point.color)}
          title={point.label}
        >
          <Popup>{point.label}</Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
