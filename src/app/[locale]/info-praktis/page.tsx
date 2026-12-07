import { MapPin } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PracticalContent } from "@/components/practical/practical-content";
import { PracticalSkeleton } from "@/components/practical/practical-skeleton";
import { buildAlternates } from "@/lib/site";

type PracticalInfoPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: Pick<PracticalInfoPageProps, "params">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Practical.meta" });

  return {
    title: t("title"),
    description: t("description"),
    alternates: buildAlternates(locale, "/info-praktis"),
    openGraph: {
      title: t("title"),
      description: t("description"),
      type: "website",
    },
  };
}

export default async function PracticalInfoPage({
  params,
}: PracticalInfoPageProps) {
  const t = await getTranslations("Practical");

  return (
    <div className="w-full">
      <header className="mx-auto w-full max-w-6xl px-4 pt-12 pb-8 sm:px-6 sm:pt-16">
        <span className="inline-flex items-center gap-2 rounded-full border border-mangrove/15 bg-white/70 px-3 py-1.5 text-xs font-semibold tracking-wider text-mangrove uppercase">
          <MapPin className="size-3.5 text-crab" aria-hidden="true" />
          {t("header.badge")}
        </span>

        <h1 className="mt-4 max-w-2xl text-balance font-heading text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          {t("header.title")}
        </h1>

        <p className="mt-3 max-w-2xl text-pretty text-base leading-relaxed text-ink/70">
          {t("header.description")}
        </p>
      </header>

      <Suspense fallback={<PracticalSkeleton label={t("loading")} />}>
        <PracticalContent params={params} />
      </Suspense>
    </div>
  );
}
