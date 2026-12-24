import {
  ExternalLink,
  Info,
  MessageSquare,
  Sprout,
  Target,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Mascot } from "@/components/mascot/mascot";
import { buildAlternates } from "@/lib/site";

type AboutPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: Pick<AboutPageProps, "params">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "About.meta" });

  return {
    title: t("title"),
    description: t("description"),
    alternates: buildAlternates(locale, "/tentang"),
    openGraph: {
      title: t("title"),
      description: t("description"),
      type: "website",
    },
  };
}

export default async function AboutPage() {
  const t = await getTranslations("About");
  const goals = t.raw("goals") as string[];
  const feedbackUrl = process.env.NEXT_PUBLIC_FEEDBACK_URL?.trim();

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <span className="inline-flex items-center rounded-full border border-mangrove/15 bg-white/70 px-3 py-1.5 text-xs font-semibold tracking-wider text-mangrove uppercase">
            {t("badge")}
          </span>

          <h1 className="mt-4 text-balance font-heading text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {t("title")}
          </h1>

          <p className="mt-3 max-w-2xl text-pretty text-base leading-relaxed text-ink/70">
            {t("description")}
          </p>
        </div>

        <Mascot
          pose="beki-wave"
          size="md"
          className="self-center sm:self-auto"
        />
      </div>

      <div className="mt-10 space-y-5">
        <article className="rounded-3xl border border-mangrove/10 bg-white/60 p-5 shadow-sm sm:p-6">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <Image
              src="/brand/logo-seal.webp"
              alt={t("sealAlt")}
              width={512}
              height={512}
              sizes="112px"
              className="size-24 shrink-0 object-contain sm:size-28"
            />
            <div className="min-w-0">
              <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-ink">
                <Info className="size-5 text-crab" aria-hidden="true" />
                {t("aboutTitle")}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink/70">
                {t("aboutBody")}
              </p>
            </div>
          </div>
        </article>

        <article className="rounded-3xl border border-mangrove/10 bg-white/60 p-5 shadow-sm sm:p-6">
          <div className="flex flex-col-reverse items-start gap-4 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-ink">
                <Sprout className="size-5 text-crab" aria-hidden="true" />
                {t("originTitle")}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink/70">
                {t("originBody")}
              </p>
            </div>
            <Mascot
              pose="kiti-happy"
              size="sm"
              className="self-center sm:self-auto"
            />
          </div>
        </article>

        <article className="rounded-3xl border border-mangrove/10 bg-white/60 p-5 shadow-sm sm:p-6">
          <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-ink">
            <Target className="size-5 text-crab" aria-hidden="true" />
            {t("goalsTitle")}
          </h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink/70">
            {goals.map((goal, index) => (
              <li key={index}>{goal}</li>
            ))}
          </ul>
        </article>

        <article
          id="umpan-balik"
          className="rounded-3xl border border-mangrove/10 bg-white/60 p-5 shadow-sm sm:p-6"
        >
          <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-ink">
            <MessageSquare className="size-5 text-crab" aria-hidden="true" />
            {t("feedbackTitle")}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink/70">
            {t("feedbackDescription")}
          </p>
          {feedbackUrl ? (
            <a
              href={feedbackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-mangrove/20 bg-white px-5 text-sm font-semibold text-mangrove transition-colors hover:bg-mangrove/5 focus-visible:ring-2 focus-visible:ring-mangrove focus-visible:ring-offset-2 focus-visible:ring-offset-cream focus-visible:outline-none"
            >
              {t("feedbackCta")}
              <ExternalLink className="size-4" aria-hidden="true" />
            </a>
          ) : (
            <p className="mt-4 text-sm leading-relaxed text-ink/70">
              {t("feedbackCta")}
            </p>
          )}
          <p className="mt-2 text-xs leading-relaxed text-ink/70">
            {t("feedbackNote")}
          </p>
        </article>
      </div>
    </section>
  );
}
