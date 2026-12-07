import type { Metadata } from "next";
import { routing } from "@/i18n/routing";

const FALLBACK_SITE_URL = "http://localhost:3000";

/**
 * Base URL of the public site, taken from NEXT_PUBLIC_SITE_URL.
 * Falls back to localhost for local development.
 */
export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();

  return (configured && configured.length > 0 ? configured : FALLBACK_SITE_URL)
    .replace(/\/+$/, "");
}

/** Build a locale-prefixed path, e.g. localePath("en", "/destinasi") -> "/en/destinasi". */
export function getLocalePath(locale: string, path: string): string {
  const normalized =
    path === "/" || path.length === 0
      ? ""
      : path.startsWith("/")
        ? path
        : `/${path}`;

  return `/${locale}${normalized}`;
}

/** Absolute URL for a locale-prefixed path. */
export function getAbsoluteUrl(locale: string, path: string): string {
  return `${getSiteUrl()}${getLocalePath(locale, path)}`;
}

/**
 * Canonical + hreflang alternates for a page that exists in every locale.
 * Relative paths are resolved against `metadataBase` in the locale layout.
 */
export function buildAlternates(
  locale: string,
  path: string,
): Metadata["alternates"] {
  const languages: Record<string, string> = {};

  for (const availableLocale of routing.locales) {
    languages[availableLocale] = getLocalePath(availableLocale, path);
  }

  languages["x-default"] = getLocalePath(routing.defaultLocale, path);

  return {
    canonical: getLocalePath(locale, path),
    languages,
  };
}
