import { Leaf } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type BrandProps = {
  className?: string;
  tone?: "dark" | "light";
};

export function Brand({ className, tone = "dark" }: BrandProps) {
  const t = useTranslations("Nav");

  return (
    <Link
      href="/"
      aria-label={t("brand")}
      className={cn("inline-flex min-w-0 items-center gap-2", className)}
    >
      <span
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-full",
          tone === "dark" ? "bg-mangrove text-cream" : "bg-cream/15 text-cream",
        )}
      >
        <Leaf className="size-5" aria-hidden="true" />
      </span>
      <span
        className={cn(
          "truncate font-heading text-lg font-semibold tracking-tight",
          tone === "dark" ? "text-mangrove" : "text-cream",
        )}
      >
        {t("brand")}
      </span>
    </Link>
  );
}
