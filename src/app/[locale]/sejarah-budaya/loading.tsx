import { getTranslations } from "next-intl/server";
import { ArticleListSkeleton } from "@/components/articles/article-skeletons";

export default async function HistoryLoading() {
  const t = await getTranslations("Articles");

  return <ArticleListSkeleton label={t("loading")} />;
}
