export interface Article {
  id: string;
  slug: string;
  title_id: string;
  title_en: string;
  body_id: string;
  body_en: string;
  cover_image: string | null;
  related_place_ids: string[];
  is_published: boolean;
  updated_at: string;
}

export type ArticleSeed = Omit<Article, "id" | "updated_at">;
