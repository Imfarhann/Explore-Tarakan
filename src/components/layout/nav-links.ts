export const navItems = [
  { key: "home", href: "/" },
  { key: "destinations", href: "/destinasi" },
  { key: "food", href: "/kuliner" },
  { key: "map", href: "/peta" },
  { key: "itinerary", href: "/itinerary" },
  { key: "history", href: "/sejarah-budaya" },
  { key: "practical", href: "/info-praktis" },
  { key: "about", href: "/tentang" },
] as const;

export type NavKey = (typeof navItems)[number]["key"];

export const primaryNavItems = navItems.slice(0, 5);

export const footerInfoItems = navItems.slice(5);
