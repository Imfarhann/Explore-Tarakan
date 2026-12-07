import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ItineraryResultView } from "@/components/itinerary/itinerary-result-view";
import { ItineraryResultSkeleton } from "@/components/itinerary/itinerary-skeletons";
import { generateItinerary } from "@/lib/itinerary";
import { parseItinerarySearchParams } from "@/lib/itinerary/url";
import {
  getPublishedAttractions,
  getPublishedFood,
} from "@/lib/places";
import { buildAlternates } from "@/lib/site";

type ItineraryResultPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export async function generateMetadata({
  params,
}: Pick<ItineraryResultPageProps, "params">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale,
    namespace: "Itinerary.meta.result",
  });

  return {
    title: t("title"),
    description: t("description"),
    alternates: buildAlternates(locale, "/itinerary/result"),
    robots: {
      index: false,
      follow: false,
    },
    openGraph: {
      title: t("title"),
      description: t("description"),
      type: "website",
    },
  };
}

export default async function ItineraryResultPage({
  params,
  searchParams,
}: ItineraryResultPageProps) {
  const t = await getTranslations("Itinerary");

  return (
    <Suspense
      fallback={<ItineraryResultSkeleton label={t("skeleton.result")} />}
    >
      <ItineraryResultContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function ItineraryResultContent({
  params,
  searchParams,
}: ItineraryResultPageProps) {
  const [{ locale }, rawSearchParams] = await Promise.all([
    params,
    searchParams,
  ]);
  const parsed = parseItinerarySearchParams(rawSearchParams);

  if (!parsed.ok) {
    redirect(`/${locale}/itinerary?invalid=1`);
  }

  await connection();
  const now = new Date();

  const [attractions, food] = await Promise.all([
    getPublishedAttractions(),
    getPublishedFood(),
  ]);
  const places = [...attractions, ...food];
  const result = generateItinerary(parsed.input, places, now);

  return (
    <ItineraryResultView
      locale={locale}
      input={parsed.input}
      result={result}
      places={places}
    />
  );
}
