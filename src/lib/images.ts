const SEED_PLACEHOLDER_PATTERN =
  /^\/places\/placeholder-[^/]+\.(?:jpe?g|png|webp|avif)$/i;

/** Normalize an image source and drop empty/whitespace-only values. */
export function normalizeImageSrc(src?: string | null): string | null {
  const value = src?.trim();

  return value && value.length > 0 ? value : null;
}

/**
 * The seed data points at `/places/placeholder-*.jpg` files that are not
 * shipped in `public/`. Treat those (and empty values) as unavailable so the
 * UI never requests a missing file.
 */
export function isUnavailableImageSrc(src?: string | null): boolean {
  const value = normalizeImageSrc(src);

  if (!value) {
    return true;
  }

  return SEED_PLACEHOLDER_PATTERN.test(value);
}

/** Cover image safe to use for metadata/Open Graph, or null when unavailable. */
export function getUsableCoverImage(src?: string | null): string | null {
  const value = normalizeImageSrc(src);

  if (!value || SEED_PLACEHOLDER_PATTERN.test(value)) {
    return null;
  }

  return value;
}
