import {
  ArrowRight,
  BookOpen,
  Compass,
  UtensilsCrossed,
} from "lucide-react";
import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { ArticleCard } from "@/components/articles/article-card";
import { DestinationCard } from "@/components/destinations/destination-card";
import { FoodCard } from "@/components/food/food-card";
import { Link } from "@/i18n/navigation";
import { getPublishedArticles } from "@/lib/articles";
import {
  getPublishedAttractions,
  getPublishedFood,
} from "@/lib/places";

type HomeSectionsProps = {
  params: Promise<{ locale: string }>;
};

type HomeSectionProps = {
  icon: ReactNode;
  title: string;
  description: string;
  href: string;
  viewAll: string;
  children: ReactNode;
};

function HomeSection({
  icon,
  title,
  description,
  href,
  viewAll,
  children,
}: HomeSectionProps) {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-mangrove uppercase">
            {icon}
            {title}
          </span>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink/65">
            {description}
          </p>
        </div>

        <Link
          href={href}
          className="inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-mangrove underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-mangrove focus-visible:ring-offset-2 focus-visible:ring-offset-cream focus-visible:outline-none"
        >
          {viewAll}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-5">{children}</div>
    </section>
  );
}

export async function HomeSections({ params }: HomeSectionsProps) {
  const { locale } = await params;
  const [attractions, food, articles, t] = await Promise.all([
    getPublishedAttractions(),
    getPublishedFood(),
    getPublishedArticles(),
    getTranslations({ locale, namespace: "Home.sections" }),
  ]);

  const featuredAttractions = attractions.slice(0, 4);
  const featuredFood = food.slice(0, 4);
  const featuredArticles = articles.slice(0, 3);

  if (
    featuredAttractions.length === 0 &&
    featuredFood.length === 0 &&
    featuredArticles.length === 0
  ) {
    return null;
  }

  return (
    <div className="w-full">
      {featuredAttractions.length > 0 ? (
        <HomeSection
          icon={<Compass className="size-4 text-crab" aria-hidden="true" />}
          title={t("destinations.title")}
          description={t("destinations.description")}
          href="/destinasi"
          viewAll={t("viewAll")}
        >
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredAttractions.map((place) => (
              <DestinationCard
                key={place.id}
                place={place}
                locale={locale}
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
              />
            ))}
          </div>
        </HomeSection>
      ) : null}

      {featuredFood.length > 0 ? (
        <HomeSection
          icon={
            <UtensilsCrossed className="size-4 text-crab" aria-hidden="true" />
          }
          title={t("food.title")}
          description={t("food.description")}
          href="/kuliner"
          viewAll={t("viewAll")}
        >
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredFood.map((place) => (
              <FoodCard
                key={place.id}
                place={place}
                locale={locale}
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
              />
            ))}
          </div>
        </HomeSection>
      ) : null}

      {featuredArticles.length > 0 ? (
        <HomeSection
          icon={<BookOpen className="size-4 text-crab" aria-hidden="true" />}
          title={t("history.title")}
          description={t("history.description")}
          href="/sejarah-budaya"
          viewAll={t("viewAll")}
        >
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredArticles.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                locale={locale}
              />
            ))}
          </div>
        </HomeSection>
      ) : null}
    </div>
  );
}
