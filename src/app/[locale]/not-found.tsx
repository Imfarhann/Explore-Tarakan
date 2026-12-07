import { getLocale, getTranslations } from "next-intl/server";
import { NotFoundView } from "@/components/layout/not-found-view";

export default async function LocaleNotFound() {
  const [locale, t] = await Promise.all([
    getLocale(),
    getTranslations("NotFound"),
  ]);

  return (
    <NotFoundView
      locale={locale}
      badge={t("badge")}
      title={t("title")}
      description={t("description")}
      home={t("home")}
      destinations={t("destinations")}
    />
  );
}
