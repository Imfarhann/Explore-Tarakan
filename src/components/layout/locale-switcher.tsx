"use client";

import { Check, ChevronDown, Globe } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

type LocaleSwitcherProps = {
  className?: string;
};

export function LocaleSwitcher({ className }: LocaleSwitcherProps) {
  const t = useTranslations("LocaleSwitcher");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  function switchLocale(nextLocale: Locale) {
    router.replace(pathname, { locale: nextLocale });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t("label")}
        className={cn(
          "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-mangrove/15 bg-white/60 px-3 text-xs font-semibold uppercase tracking-wide text-ink transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mangrove/40",
          className,
        )}
      >
        <Globe className="size-4 text-mangrove" aria-hidden="true" />
        <span>{locale}</span>
        <ChevronDown className="size-3.5 text-ink/70" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-52">
        <DropdownMenuLabel>{t("label")}</DropdownMenuLabel>
        {routing.locales.map((option) => (
          <DropdownMenuItem
            key={option}
            onClick={() => switchLocale(option)}
            className="min-h-10 cursor-pointer"
          >
            <span className="flex-1">{t(`languages.${option}`)}</span>
            {option === locale ? (
              <Check className="size-4 text-mangrove" aria-hidden="true" />
            ) : null}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
