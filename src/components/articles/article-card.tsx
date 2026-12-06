import { ArrowRight, CalendarDays } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { PlaceImage } from "@/components/destinations/place-image";
import { Link } from "@/i18n/navigation";
import { formatDate } from "@/lib/format";
import { pickLocalized } from "@/lib/localized";
import { getMarkdownExcerpt } from "@/lib/markdown";
import type { Article } from "@/types/article";

type ArticleCardProps = {
  article: Article;
  locale: string;
  showUpdated?: boolean;
};

export async function ArticleCard({
  article,
  locale,
  showUpdated = false,
}: ArticleCardProps) {
  const t = await getTranslations({ locale, namespace: "Articles" });
  const title =
    pickLocalized(article.title_id, article.title_en, locale) || article.slug;
  const body = pickLocalized(article.body_id, article.body_en, locale);
  const excerpt = getMarkdownExcerpt(body, 150);
  const updated = showUpdated ? formatDate(article.updated_at, locale) : "";

  return (
    <article className="h-full">
      <Link
        href={`/sejarah-budaya/${article.slug}`}
        className="group flex h-full flex-col overflow-hidden rounded-2xl border border-mangrove/10 bg-white shadow-sm transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:ring-mangrove focus-visible:ring-offset-2 focus-visible:ring-offset-cream focus-visible:outline-none"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-mangrove/10">
          <PlaceImage
            src={article.cover_image}
            alt={title}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="transition-transform duration-500 group-hover:scale-105"
          />
        </div>

        <div className="flex flex-1 flex-col p-4 sm:p-5">
          {updated ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink/55">
              <CalendarDays className="size-3.5 text-crab" aria-hidden="true" />
              {t("updated", { date: updated })}
            </span>
          ) : null}

          <h2 className="mt-2 font-heading text-lg leading-snug font-semibold text-ink">
            {title}
          </h2>

          {excerpt ? (
            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink/70">
              {excerpt}
            </p>
          ) : null}

          <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-mangrove">
            {t("readArticle")}
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </div>
      </Link>
    </article>
  );
}
