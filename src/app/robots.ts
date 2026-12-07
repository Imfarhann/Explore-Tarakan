import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/id/itinerary/result", "/en/itinerary/result"],
    },
    sitemap: `${getSiteUrl()}/sitemap.xml`,
  };
}
