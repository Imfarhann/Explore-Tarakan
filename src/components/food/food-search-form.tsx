"use client";

import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { useRouter } from "@/i18n/navigation";

type FoodSearchFormProps = {
  initialQuery: string;
  category: string;
  price: string;
};

export function FoodSearchForm({
  initialQuery,
  category,
  price,
}: FoodSearchFormProps) {
  const t = useTranslations("Food");
  const router = useRouter();
  const [value, setValue] = useState(initialQuery);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const query: Record<string, string> = {};

    if (category && category !== "all") {
      query.category = category;
    }

    if (price && price !== "all") {
      query.price = price;
    }

    const trimmed = value.trim();

    if (trimmed) {
      query.q = trimmed;
    }

    router.push({ pathname: "/kuliner", query });
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className="flex flex-col gap-2 sm:flex-row"
    >
      <label htmlFor="food-search" className="sr-only">
        {t("searchLabel")}
      </label>

      <div className="relative flex-1">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink/40"
          aria-hidden="true"
        />
        <input
          id="food-search"
          name="q"
          type="search"
          autoComplete="off"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={t("searchPlaceholder")}
          className="h-11 w-full rounded-full border border-mangrove/15 bg-white pr-4 pl-10 text-sm text-ink transition-colors placeholder:text-ink/40 focus:border-mangrove focus:ring-2 focus:ring-mangrove/20 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-mangrove px-5 text-sm font-semibold text-cream transition-colors hover:bg-mangrove/90 focus-visible:ring-2 focus-visible:ring-mangrove focus-visible:ring-offset-2 focus-visible:ring-offset-cream focus-visible:outline-none sm:w-auto"
      >
        <Search className="size-4" aria-hidden="true" />
        {t("searchButton")}
      </button>
    </form>
  );
}
