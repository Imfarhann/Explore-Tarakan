import NextLink from "next/link";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type BrandProps = {
  className?: string;
  tone?: "dark" | "light";
  label: string;
  href?: string;
  priority?: boolean;
};

export function Brand({
  className,
  tone = "dark",
  label,
  href,
  priority = false,
}: BrandProps) {
  const classes = cn("inline-flex min-w-0 items-center gap-2", className);
  const content = (
    <>
      <span
        className={cn(
          "relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-full",
          tone === "dark"
            ? "bg-cream ring-1 ring-mangrove/10"
            : "bg-cream ring-2 ring-cream/40",
        )}
      >
        <Image
          src="/brand/logo-mark.webp"
          alt=""
          width={256}
          height={256}
          priority={priority}
          className="size-full object-cover"
        />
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
