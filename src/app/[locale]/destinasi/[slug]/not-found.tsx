import { Compass } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function DestinationNotFound() {
  const t = await getTranslations("DestinationDetail.notFound");

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
      <span className="grid size-14 place-items-center rounded-full bg-crab/15 text-crab">
        <Compass className="size-6" aria-hidden="true" />
      </span>

      <h1 className="mt-6 font-heading text-3xl font-bold text-ink">
        {t("title")}
      </h1>

      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink/70 sm:text-base">
        {t("description")}
      </p>

      <Link
        href="/destinasi"
        className="mt-8 inline-flex min-h-11 items-center justify-center rounded-full bg-mangrove px-5 text-sm font-semibold text-cream transition-colors hover:bg-mangrove/90 focus-visible:ring-2 focus-visible:ring-mangrove focus-visible:ring-offset-2 focus-visible:ring-offset-cream focus-visible:outline-none"
      >
        {t("back")}
      </Link>
    </section>
  );
}
