import L from "leaflet";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const categoryColors: Record<string, string> = {
  alam: "#7BB661",
  sejarah: "#1F5E3B",
  kuliner: "#F28C28",
  belanja: "#B45309",
  religi: "#0F766E",
  pulau: "#0C4A6E",
  seafood: "#0369A1",
  kepiting: "#DC2626",
  kopi: "#6B4F3A",
  jajanan: "#DB2777",
  sarapan: "#CA8A04",
  default: "#1F5E3B",
};

let defaultIconConfigured = false;

export function configureDefaultLeafletIcon() {
  if (defaultIconConfigured) {
    return;
  }

  delete (L.Icon.Default.prototype as { _getIconUrl?: unknown })._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x.src,
    iconUrl: markerIcon.src,
    shadowUrl: markerShadow.src,
  });
  defaultIconConfigured = true;
}

export function getCategoryColor(category: string): string {
  return categoryColors[category] ?? categoryColors.default;
}

export function createCategoryIcon(category: string): L.DivIcon {
  const color = getCategoryColor(category);

  return L.divIcon({
    className: "explore-map-marker",
    html: `<span style="display:block;width:26px;height:26px;border-radius:9999px;background:${color};border:3px solid #fff;box-shadow:0 1px 5px rgba(27,42,34,0.35)"></span>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    popupAnchor: [0, -16],
  });
}
