import { CalendarDays } from "lucide-react";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { PlaceImage } from "@/components/destinations/place-image";
import { formatDate } from "@/lib/format";
import { getArticleDetail } from "@/lib/articles";
import { pickLocalized } from "@/lib/localized";
import { getPublishedPlacesByIds } from "@/lib/places";
import { Markdown } from "./markdown";
import { RelatedPlaces } from "./related-places";

type ArticleDetailViewProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function ArticleDetailView({ params }: ArticleDetailViewProps) {
  const { locale, slug } = await params;
  const article = await getArticleDetail(slug);

  if (!article) {
    notFound();
  }

  const t = await getTranslations({ locale, namespace: "Articles" });
  const title =
    pickLocalized(article.title_id, article.title_en, locale) || article.slug;
  const body = pickLocalized(article.body_id, article.body_en, locale);
  const updated = formatDate(article.updated_at, locale);
  const related =
    article.related_place_ids.length > 0
      ? await getPublishedPlacesByIds(article.related_place_ids)
      : [];

  return (
    <article className="mx-auto w-full max-w-3xl px-4 pb-16 sm:px-6">
      <header className="pt-6 sm:pt-8">
        <span className="inline-flex items-center rounded-full border border-mangrove/15 bg-white/70 px-3 py-1.5 text-xs font-semibold tracking-wider text-mangrove uppercase">
          {t("badge")}
        </span>

        <h1 className="mt-4 text-balance font-heading text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          {title}
        </h1>

        {updated ? (
          <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-ink/55">
            <CalendarDays className="size-4 text-crab" aria-hidden="true" />
            {t("updated", { date: updated })}
          </p>
        ) : null}
      </header>

      {article.cover_image ? (
        <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-2xl bg-mangrove/10">
          <PlaceImage
            src={article.cover_image}
            alt={title}
            priority
            sizes="(min-width: 768px) 768px, 100vw"
          />
        </div>
      ) : null}

      <div className="mt-8">
        <Markdown content={body} />
      </div>

      <RelatedPlaces places={related} locale={locale} />
    </article>
  );
}
