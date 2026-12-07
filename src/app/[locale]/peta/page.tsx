import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { MapExperience } from "@/components/map/map-experience";
import { MapPageSkeleton } from "@/components/map/map-skeleton";
import { getMapPlaces } from "@/lib/places";
import { buildAlternates } from "@/lib/site";

type MapPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: Pick<MapPageProps, "params">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Map.meta" });

  return {
    title: t("title"),
    description: t("description"),
    alternates: buildAlternates(locale, "/peta"),
    openGraph: {
      title: t("title"),
      description: t("description"),
      type: "website",
    },
  };
}

export default async function MapPage({ params }: MapPageProps) {
  const t = await getTranslations("Map");

  return (
    <Suspense fallback={<MapPageSkeleton label={t("loading")} />}>
      <MapContent params={params} />
    </Suspense>
  );
}

async function MapContent({ params }: Pick<MapPageProps, "params">) {
  const [{ locale }, places] = await Promise.all([params, getMapPlaces()]);

  return <MapExperience places={places} locale={locale} />;
}
