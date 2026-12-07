import Link from "next/link";
import { ArrowRight, Home } from "lucide-react";
import { Mascot } from "@/components/mascot/mascot";
import { getLocalePath } from "@/lib/site";

type NotFoundViewProps = {
  locale: string;
  badge: string;
  title: string;
  description: string;
  home: string;
  destinations: string;
};

export function NotFoundView({
  locale,
  badge,
  title,
  description,
  home,
  destinations,
}: NotFoundViewProps) {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
      <Mascot pose="beki-lost" size="md" priority />

      <span className="mt-6 inline-flex items-center rounded-full border border-mangrove/15 bg-white/70 px-3 py-1.5 text-xs font-semibold tracking-wider text-mangrove uppercase">
        {badge}
      </span>

      <h1 className="mt-4 font-heading text-3xl font-bold text-ink sm:text-4xl">
        {title}
      </h1>

      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink/70 sm:text-base">
        {description}
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          href={getLocalePath(locale, "/")}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-mangrove px-5 text-sm font-semibold text-cream transition-colors hover:bg-mangrove/90 focus-visible:ring-2 focus-visible:ring-mangrove focus-visible:ring-offset-2 focus-visible:ring-offset-cream focus-visible:outline-none"
        >
          <Home className="size-4" aria-hidden="true" />
          {home}
        </Link>

        <Link
          href={getLocalePath(locale, "/destinasi")}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-mangrove/20 bg-white px-5 text-sm font-semibold text-mangrove transition-colors hover:bg-mangrove/5 focus-visible:ring-2 focus-visible:ring-mangrove focus-visible:ring-offset-2 focus-visible:ring-offset-cream focus-visible:outline-none"
        >
          {destinations}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
