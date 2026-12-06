import { cache } from "react";
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase";
import type { Article } from "@/types/article";

const ARTICLE_COLUMNS = [
  "id",
  "slug",
  "title_id",
  "title_en",
  "body_id",
  "body_en",
  "cover_image",
  "related_place_ids",
  "is_published",
  "updated_at",
].join(", ");

function normalizeArticle(row: Article): Article {
  return {
    ...row,
    cover_image: row.cover_image?.trim() ? row.cover_image : null,
    related_place_ids: row.related_place_ids ?? [],
  };
}

export const getPublishedArticles = cache(async (): Promise<Article[]> => {
  if (!isSupabaseConfigured()) {
    return [];
  }

  const supabase = createServerSupabaseClient();
  const { data, error } = await supabase
    .from("articles")
    .select(ARTICLE_COLUMNS)
    .eq("is_published", true)
    .order("updated_at", { ascending: false })
    .order("title_id", { ascending: true });

  if (error) {
    console.error("Failed to load published articles:", error.message);
    return [];
  }

  return (data as unknown as Article[]).map(normalizeArticle);
});

export const getArticleDetail = cache(
  async (slug: string): Promise<Article | null> => {
    const articles = await getPublishedArticles();
    return articles.find((article) => article.slug === slug) ?? null;
  },
);
