import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { getPublishedArticles } from "@/lib/articles";
import { getPublishedAttractions, getPublishedFood } from "@/lib/places";
import { getAbsoluteUrl } from "@/lib/site";

type SitemapPath = {
  path: string;
  lastModified?: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
};

const STATIC_PATHS: SitemapPath[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/destinasi", priority: 0.9, changeFrequency: "weekly" },
  { path: "/kuliner", priority: 0.9, changeFrequency: "weekly" },
  { path: "/peta", priority: 0.7, changeFrequency: "monthly" },
  { path: "/itinerary", priority: 0.8, changeFrequency: "monthly" },
  { path: "/sejarah-budaya", priority: 0.8, changeFrequency: "monthly" },
  { path: "/info-praktis", priority: 0.7, changeFrequency: "monthly" },
  { path: "/tentang", priority: 0.5, changeFrequency: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [attractions, food, articles] = await Promise.all([
    getPublishedAttractions(),
    getPublishedFood(),
    getPublishedArticles(),
  ]);

  const dynamicPaths: SitemapPath[] = [
    ...attractions.map((place) => ({
      path: `/destinasi/${place.slug}`,
      lastModified: place.updated_at,
      priority: 0.8,
      changeFrequency: "monthly" as const,
    })),
    ...food.map((place) => ({
      path: `/kuliner/${place.slug}`,
      lastModified: place.updated_at,
      priority: 0.7,
      changeFrequency: "monthly" as const,
    })),
    ...articles.map((article) => ({
      path: `/sejarah-budaya/${article.slug}`,
      lastModified: article.updated_at,
      priority: 0.7,
      changeFrequency: "monthly" as const,
    })),
  ];

  const paths = [...STATIC_PATHS, ...dynamicPaths];

  return paths.flatMap((entry) => {
    const languages: Record<string, string> = {};

    for (const locale of routing.locales) {
      languages[locale] = getAbsoluteUrl(locale, entry.path);
    }

    return routing.locales.map((locale) => ({
      url: getAbsoluteUrl(locale, entry.path),
      lastModified: entry.lastModified,
      changeFrequency: entry.changeFrequency,
      priority: entry.priority,
      alternates: { languages },
    }));
  });
}
