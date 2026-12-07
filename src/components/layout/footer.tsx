import Link from "next/link";
import { MapPin } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { getLocalePath } from "@/lib/site";
import { Brand } from "./brand";
import { footerInfoItems, primaryNavItems, type NavKey } from "./nav-links";

type FooterProps = {
  locale: string;
};

export async function Footer({ locale }: FooterProps) {
  const t = await getTranslations({ locale, namespace: "Footer" });
  const nav = await getTranslations({ locale, namespace: "Nav" });

  return (
    <footer className="border-t border-mangrove/20 bg-mangrove text-cream">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr]">
        <div>
          <Brand
            tone="light"
            label={nav("brand")}
            href={getLocalePath(locale, "/")}
          />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/80">
            {t("description")}
          </p>
          <p className="mt-4 flex items-start gap-2 text-sm text-cream/80">
            <MapPin
              className="mt-0.5 size-4 shrink-0 text-leaf"
              aria-hidden="true"
            />
            <span>{t("location")}</span>
          </p>
        </div>

        <FooterLinkGroup
          title={t("exploreTitle")}
          items={primaryNavItems}
          locale={locale}
        />
        <FooterLinkGroup
          title={t("infoTitle")}
          items={footerInfoItems}
          locale={locale}
        />
      </div>

      <div className="border-t border-cream/15">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-cream/80 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>{t("copyright")}</p>
          <p>{t("madeIn")}</p>
        </div>
      </div>
    </footer>
  );
}

type FooterLinkGroupProps = {
  title: string;
  items: readonly { readonly key: NavKey; readonly href: string }[];
  locale: string;
};

async function FooterLinkGroup({
  title,
  items,
  locale,
}: FooterLinkGroupProps) {
  const nav = await getTranslations({ locale, namespace: "Nav" });

  return (
    <div>
      <h2 className="font-heading text-sm font-semibold tracking-wider text-leaf uppercase">
        {title}
      </h2>
      <ul className="mt-4 space-y-1">
        {items.map((item) => (
          <li key={item.key}>
            <Link
              href={getLocalePath(locale, item.href)}
              className="inline-flex min-h-9 items-center text-sm text-cream/80 transition-colors hover:text-cream"
            >
              {nav(item.key)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
