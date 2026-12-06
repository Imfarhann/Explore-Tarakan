import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { ItineraryForm } from "@/components/itinerary/itinerary-form";
import { ItineraryFormSkeleton } from "@/components/itinerary/itinerary-skeletons";
import { resolveStartDate } from "@/lib/itinerary/time";
import {
  getDefaultItineraryInput,
  hasItineraryParams,
  parseItinerarySearchParams,
} from "@/lib/itinerary/url";

type ItineraryPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export async function generateMetadata({
  params,
}: Pick<ItineraryPageProps, "params">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale,
    namespace: "Itinerary.meta.form",
  });

  return {
    title: t("title"),
    description: t("description"),
    openGraph: {
      title: t("title"),
      description: t("description"),
      type: "website",
    },
  };
}

export default async function ItineraryPage({
  params,
  searchParams,
}: ItineraryPageProps) {
  const t = await getTranslations("Itinerary");

  return (
    <Suspense fallback={<ItineraryFormSkeleton label={t("skeleton.form")} />}>
      <ItineraryFormContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function ItineraryFormContent({
  params,
  searchParams,
}: ItineraryPageProps) {
  const [{ locale }, rawSearchParams] = await Promise.all([
    params,
    searchParams,
  ]);
  const parsed = parseItinerarySearchParams(rawSearchParams);
  const hasParams = hasItineraryParams(rawSearchParams);
  const invalidFlag = rawSearchParams.invalid;
  const showInvalidParams =
    invalidFlag === "1" || (hasParams && !parsed.ok);
  const initialInput =
    hasParams && parsed.ok ? parsed.input : getDefaultItineraryInput();
  const defaultDate = resolveStartDate(undefined);

  return (
    <ItineraryForm
      actionPath={`/${locale}/itinerary/result`}
      initialInput={initialInput}
      defaultDate={defaultDate}
      showInvalidParams={showInvalidParams}
    />
  );
}
