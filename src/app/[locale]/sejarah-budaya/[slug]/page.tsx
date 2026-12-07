import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { ArticleDetailView } from "@/components/articles/article-detail";
import { ArticleDetailSkeleton } from "@/components/articles/article-skeletons";
import { Link } from "@/i18n/navigation";
import { getArticleDetail } from "@/lib/articles";
import { getUsableCoverImage } from "@/lib/images";
import { pickLocalized } from "@/lib/localized";
import { getMarkdownExcerpt } from "@/lib/markdown";
import { buildAlternates } from "@/lib/site";

type ArticlePageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata({
  params,
}: Pick<ArticlePageProps, "params">): Promise<Metadata> {
  const { locale, slug } = await params;
  const t = await getTranslations({ locale, namespace: "Articles" });
  const article = await getArticleDetail(slug);

  if (!article) {
    return {
      title: t("meta.fallbackTitle"),
      description: t("meta.fallbackDescription"),
      alternates: buildAlternates(locale, `/sejarah-budaya/${slug}`),
    };
  }

  const title =
    pickLocalized(article.title_id, article.title_en, locale) || article.slug;
  const body = pickLocalized(article.body_id, article.body_en, locale);
  const description =
    getMarkdownExcerpt(body, 160) || t("meta.fallbackDescription");
  const coverImage = getUsableCoverImage(article.cover_image);
  const openGraph: NonNullable<Metadata["openGraph"]> = {
    title,
    description,
    type: "article",
  };

  if (coverImage) {
    openGraph.images = [{ url: coverImage, alt: title }];
  }

  return {
    title,
    description,
    alternates: buildAlternates(locale, `/sejarah-budaya/${slug}`),
    openGraph,
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const t = await getTranslations("Articles");

  return (
    <div className="w-full">
      <div className="mx-auto w-full max-w-3xl px-4 pt-8 sm:px-6 sm:pt-10">
        <Link
          href="/sejarah-budaya"
          className="inline-flex items-center gap-2 text-sm font-semibold text-mangrove underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-mangrove focus-visible:ring-offset-2 focus-visible:ring-offset-cream focus-visible:outline-none"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {t("backToList")}
        </Link>
      </div>

      <Suspense fallback={<ArticleDetailSkeleton label={t("loading")} />}>
        <ArticleDetailView params={params} />
      </Suspense>
    </div>
  );
}
