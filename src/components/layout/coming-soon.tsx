import { ArrowLeft, Sprout } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { NavKey } from "./nav-links";

type ComingSoonProps = {
  titleKey: NavKey;
};

export async function ComingSoon({ titleKey }: ComingSoonProps) {
  const t = await getTranslations("Placeholder");
  const nav = await getTranslations("Nav");

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
      <span className="grid size-14 place-items-center rounded-full bg-crab/15 text-crab">
        <Sprout className="size-6" aria-hidden="true" />
      </span>
      <p className="mt-6 text-xs font-semibold tracking-widest text-mangrove uppercase">
        {t("badge")}
      </p>
      <h1 className="mt-2 font-heading text-3xl font-bold text-ink">
        {nav(titleKey)}
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink/70 sm:text-base">
        {t("description")}
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-full bg-mangrove px-5 text-sm font-semibold text-cream transition-colors hover:bg-mangrove/90 focus-visible:ring-2 focus-visible:ring-mangrove focus-visible:ring-offset-2 focus-visible:ring-offset-cream focus-visible:outline-none"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        {t("backHome")}
      </Link>
    </section>
  );
}
