import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { ArticleDetailView } from "@/components/articles/article-detail";
import { ArticleDetailSkeleton } from "@/components/articles/article-skeletons";
import { Link } from "@/i18n/navigation";
import { getArticleDetail } from "@/lib/articles";
import { pickLocalized } from "@/lib/localized";
import { getMarkdownExcerpt } from "@/lib/markdown";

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
    };
  }

  const title =
    pickLocalized(article.title_id, article.title_en, locale) || article.slug;
  const body = pickLocalized(article.body_id, article.body_en, locale);
  const description =
    getMarkdownExcerpt(body, 160) || t("meta.fallbackDescription");

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      images: article.cover_image
        ? [{ url: article.cover_image, alt: title }]
        : undefined,
    },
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
