import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { DestinationDetailView } from "@/components/destinations/destination-detail";
import { DestinationDetailSkeleton } from "@/components/destinations/destination-skeletons";
import { Link } from "@/i18n/navigation";
import { getUsableCoverImage } from "@/lib/images";
import { pickLocalized } from "@/lib/localized";
import { getDestinationDetail } from "@/lib/places";
import { buildAlternates } from "@/lib/site";

type DestinationDetailPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata({
  params,
}: Pick<DestinationDetailPageProps, "params">): Promise<Metadata> {
  const { locale, slug } = await params;
  const t = await getTranslations({
    locale,
    namespace: "DestinationDetail",
  });
  const detail = await getDestinationDetail(slug);

  if (!detail) {
    return {
      title: t("meta.fallbackTitle"),
      description: t("meta.fallbackDescription"),
      alternates: buildAlternates(locale, `/destinasi/${slug}`),
    };
  }

  const { place } = detail;
  const name = pickLocalized(place.name_id, place.name_en, locale) || place.slug;
  const description =
    pickLocalized(place.summary_id, place.summary_en, locale) ||
    pickLocalized(place.description_id, place.description_en, locale) ||
    t("meta.fallbackDescription");
  const coverImage = getUsableCoverImage(place.cover_image);
  const openGraph: NonNullable<Metadata["openGraph"]> = {
    title: name,
    description,
    type: "article",
  };

  if (coverImage) {
    openGraph.images = [{ url: coverImage, alt: name }];
  }

  return {
    title: name,
    description,
    alternates: buildAlternates(locale, `/destinasi/${slug}`),
    openGraph,
  };
}

export default async function DestinationDetailPage({
  params,
}: DestinationDetailPageProps) {
  const t = await getTranslations("DestinationDetail");

  return (
    <div className="w-full">
      <div className="mx-auto w-full max-w-6xl px-4 pt-8 sm:px-6 sm:pt-10">
        <Link
          href="/destinasi"
          className="inline-flex items-center gap-2 text-sm font-semibold text-mangrove underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-mangrove focus-visible:ring-offset-2 focus-visible:ring-offset-cream focus-visible:outline-none"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {t("backToList")}
        </Link>
      </div>

      <Suspense fallback={<DestinationDetailSkeleton label={t("loading")} />}>
        <DestinationDetailView params={params} />
      </Suspense>
    </div>
  );
}
