import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { FoodDetailView } from "@/components/food/food-detail";
import { FoodDetailSkeleton } from "@/components/food/food-skeletons";
import { Link } from "@/i18n/navigation";
import { getUsableCoverImage } from "@/lib/images";
import { pickLocalized } from "@/lib/localized";
import { getFoodDetail } from "@/lib/places";
import { buildAlternates } from "@/lib/site";

type FoodDetailPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata({
  params,
}: Pick<FoodDetailPageProps, "params">): Promise<Metadata> {
  const { locale, slug } = await params;
  const t = await getTranslations({
    locale,
    namespace: "FoodDetail",
  });
  const detail = await getFoodDetail(slug);

  if (!detail) {
    return {
      title: t("meta.fallbackTitle"),
      description: t("meta.fallbackDescription"),
      alternates: buildAlternates(locale, `/kuliner/${slug}`),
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
    alternates: buildAlternates(locale, `/kuliner/${slug}`),
    openGraph,
  };
}

export default async function FoodDetailPage({
  params,
}: FoodDetailPageProps) {
  const t = await getTranslations("FoodDetail");

  return (
    <div className="w-full">
      <div className="mx-auto w-full max-w-6xl px-4 pt-8 sm:px-6 sm:pt-10">
        <Link
          href="/kuliner"
          className="inline-flex items-center gap-2 text-sm font-semibold text-mangrove underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-mangrove focus-visible:ring-offset-2 focus-visible:ring-offset-cream focus-visible:outline-none"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {t("backToList")}
        </Link>
      </div>

      <Suspense fallback={<FoodDetailSkeleton label={t("loading")} />}>
        <FoodDetailView params={params} />
      </Suspense>
    </div>
  );
}
