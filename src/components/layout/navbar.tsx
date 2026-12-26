"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { useTranslations } from "next-intl";
import { buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { Brand } from "./brand";
import { ctaClasses } from "./button-classes";
import { LocaleSwitcher } from "./locale-switcher";
import { navItems, primaryNavItems } from "./nav-links";

export function NavbarFallback({ brandLabel = "ExploreTarakan" }: { brandLabel?: string }) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/70 bg-cream/90 backdrop-blur supports-[backdrop-filter]:bg-cream/80">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Brand label={brandLabel} priority />
        <span
          aria-hidden="true"
          className="h-8 w-24 rounded-full bg-mangrove/10"
        />
      </div>
    </header>
  );
}

export function Navbar() {
  const t = useTranslations("Nav");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  function isActive(href: string) {
    return href === "/" ? pathname === "/" : pathname.startsWith(href);
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/70 bg-cream/90 backdrop-blur supports-[backdrop-filter]:bg-cream/80">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-mangrove focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-cream"
      >
        {t("skipToContent")}
      </a>

      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Brand label={t("brand")} priority />

        <nav
          aria-label={t("primaryLabel")}
          className="hidden items-center gap-1 lg:flex"
        >
          {primaryNavItems.map((item) => {
            const active = isActive(item.href);

            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium transition-colors hover:bg-mangrove/10 hover:text-mangrove",
                  active ? "bg-mangrove/10 text-mangrove" : "text-ink/70",
                )}
              >
                {t(item.key)}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <LocaleSwitcher />

          <Link
            href="/itinerary"
            className={cn(ctaClasses, "hidden sm:inline-flex")}
          >
            {t("planTrip")}
          </Link>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              aria-label={t("openMenu")}
              className={cn(
                buttonVariants({ variant: "ghost", size: "icon" }),
                "size-11 lg:hidden",
              )}
            >
              <Menu className="size-5" aria-hidden="true" />
            </SheetTrigger>

            <SheetContent
              side="left"
              className="w-[min(20rem,88vw)] gap-0 border-r-mangrove/20 bg-cream p-0 sm:max-w-sm"
            >
              <SheetHeader className="border-b border-border/70 py-3 pr-12 pl-4">
                <SheetTitle>
                  <Brand label={t("brand")} />
                </SheetTitle>
              </SheetHeader>

              <nav
                aria-label={t("primaryLabel")}
                className="flex flex-col gap-1 px-3 py-3"
              >
                {navItems.map((item) => {
                  const active = isActive(item.href);

                  return (
                    <Link
                      key={item.key}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex min-h-11 items-center rounded-xl px-3 text-sm font-medium transition-colors",
                        active
                          ? "bg-mangrove/10 text-mangrove"
                          : "text-ink/75 hover:bg-mangrove/5 hover:text-mangrove",
                      )}
                    >
                      {t(item.key)}
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-auto border-t border-border/70 p-3">
                <Link
                  href="/itinerary"
                  onClick={() => setOpen(false)}
                  className={cn(ctaClasses, "w-full")}
                >
                  {t("planTrip")}
                </Link>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
