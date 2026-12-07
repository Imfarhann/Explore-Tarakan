import { Leaf } from "lucide-react";
import NextLink from "next/link";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type BrandProps = {
  className?: string;
  tone?: "dark" | "light";
  label: string;
  href?: string;
};

export function Brand({ className, tone = "dark", label, href }: BrandProps) {
  const classes = cn("inline-flex min-w-0 items-center gap-2", className);
  const content = (
    <>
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
        {label}
      </span>
    </>
  );

  if (href) {
    return (
      <NextLink href={href} aria-label={label} className={classes}>
        {content}
      </NextLink>
    );
  }

  return (
    <Link href="/" aria-label={label} className={classes}>
      {content}
    </Link>
  );
}
