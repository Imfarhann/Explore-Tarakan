import { BookOpen } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { getPublishedArticles } from "@/lib/articles";
import { ArticleCard } from "./article-card";

type ArticleExplorerProps = {
  params: Promise<{ locale: string }>;
};

export async function ArticleExplorer({ params }: ArticleExplorerProps) {
  const { locale } = await params;
  const [articles, t] = await Promise.all([
    getPublishedArticles(),
    getTranslations({ locale, namespace: "Articles" }),
  ]);

  if (articles.length === 0) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">
        <div className="flex flex-col items-center rounded-3xl border border-dashed border-mangrove/20 bg-white/60 px-6 py-14 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-mangrove/10 text-mangrove">
            <BookOpen className="size-6" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-heading text-xl font-semibold text-ink">
            {t("empty.title")}
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-ink/65">
            {t("empty.description")}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">
      <p className="text-sm font-medium text-ink/60">
        {t("count", { count: articles.length })}
      </p>

      <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <ArticleCard
            key={article.id}
            article={article}
            locale={locale}
            showUpdated
          />
        ))}
      </div>
    </div>
  );
}
