import { getTranslations } from "next-intl/server";
import { ArticleDetailSkeleton } from "@/components/articles/article-skeletons";

export default async function ArticleLoading() {
  const t = await getTranslations("Articles");

  return <ArticleDetailSkeleton label={t("loading")} />;
}
