import { ArrowRight, Compass, MapPin } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { HomeSections } from "@/components/home/home-sections";
import { HomeSectionsSkeleton } from "@/components/home/home-skeletons";
import { ctaClasses, secondaryCtaClasses } from "@/components/layout/button-classes";
import { Link } from "@/i18n/navigation";

type HomePageProps = {
  params: Promise<{ locale: string }>;
};

export default async function HomePage({ params }: HomePageProps) {
  const t = await getTranslations("Home");

  return (
    <>
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-leaf/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-24 size-80 rounded-full bg-crab/10 blur-3xl"
        />

        <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-mangrove/15 bg-white/70 px-3 py-1.5 text-xs font-semibold tracking-wider text-mangrove uppercase">
              <Compass className="size-3.5 text-crab" aria-hidden="true" />
              {t("badge")}
            </span>

            <h1 className="mt-5 text-balance font-heading text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
              {t("title")}
            </h1>

            <p className="mt-4 max-w-xl text-pretty text-base leading-relaxed text-ink/70 sm:text-lg">
              {t("description")}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/itinerary" className={ctaClasses}>
                {t("planCta")}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link href="/destinasi" className={secondaryCtaClasses}>
                {t("exploreCta")}
              </Link>
            </div>

            <p className="mt-6 flex items-center gap-1.5 text-xs text-ink/55">
              <MapPin className="size-3.5 text-mangrove" aria-hidden="true" />
              {t("location")}
            </p>
          </div>

          <div
            aria-hidden="true"
            className="relative hidden lg:block"
          >
            <div className="relative overflow-hidden rounded-3xl border border-mangrove/10 bg-white/60 p-8 shadow-sm">
              <div className="absolute top-6 right-6 size-24 rounded-full bg-crab/15" />
              <div className="absolute bottom-8 left-8 size-32 rounded-full bg-leaf/20" />
              <div className="relative flex aspect-[4/3] flex-col justify-between rounded-2xl border border-mangrove/10 bg-cream/80 p-6">
                <div className="flex items-center justify-between">
                  <span className="size-10 rounded-full bg-mangrove/15" />
                  <span className="size-3 rounded-full bg-crab" />
                </div>
                <div className="space-y-3">
                  <div className="h-2.5 w-4/5 rounded-full bg-mangrove/25" />
                  <div className="h-2.5 w-3/5 rounded-full bg-mangrove/15" />
                  <div className="h-2.5 w-2/3 rounded-full bg-mangrove/10" />
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="size-4 text-crab" />
                  <div className="h-2.5 w-24 rounded-full bg-mangrove/20" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Suspense
        fallback={<HomeSectionsSkeleton label={t("sections.loading")} />}
      >
        <HomeSections params={params} />
      </Suspense>
    </>
  );
}
