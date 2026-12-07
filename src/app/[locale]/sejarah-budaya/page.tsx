import { BookOpen } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { ArticleExplorer } from "@/components/articles/article-explorer";
import { ArticleListSkeleton } from "@/components/articles/article-skeletons";
import { Mascot } from "@/components/mascot/mascot";
import { buildAlternates } from "@/lib/site";

type HistoryPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: Pick<HistoryPageProps, "params">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Articles.meta" });

  return {
    title: t("title"),
    description: t("description"),
    alternates: buildAlternates(locale, "/sejarah-budaya"),
    openGraph: {
      title: t("title"),
      description: t("description"),
      type: "website",
    },
  };
}

export default async function HistoryPage({ params }: HistoryPageProps) {
  const t = await getTranslations("Articles");

  return (
    <div className="w-full">
      <header className="mx-auto grid w-full max-w-6xl gap-4 px-4 pt-12 pb-8 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end sm:px-6 sm:pt-16">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-2 rounded-full border border-mangrove/15 bg-white/70 px-3 py-1.5 text-xs font-semibold tracking-wider text-mangrove uppercase">
            <BookOpen className="size-3.5 text-crab" aria-hidden="true" />
            {t("header.badge")}
          </span>

          <h1 className="mt-4 max-w-2xl text-balance font-heading text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {t("header.title")}
          </h1>

          <p className="mt-3 max-w-2xl text-pretty text-base leading-relaxed text-ink/70">
            {t("header.description")}
          </p>
        </div>

        <Mascot
          pose="beki-book"
          size="sm"
          className="justify-self-start sm:justify-self-end"
        />
      </header>

      <Suspense fallback={<ArticleListSkeleton label={t("loading")} />}>
        <ArticleExplorer params={params} />
      </Suspense>
    </div>
  );
}
