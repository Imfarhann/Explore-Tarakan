export const MASCOT_POSES = [
  "beki-wave",
  "beki-point",
  "beki-camera",
  "beki-book",
  "beki-think",
  "beki-lost",
  "beki-chat",
  "kiti-eat",
  "kiti-happy",
] as const;

export type MascotPose = (typeof MASCOT_POSES)[number];

export type MascotAssetExtension = "svg" | "webp";

export type MascotAsset = {
  /** File extension of the asset currently shipped for this pose. */
  extension: MascotAssetExtension;
};

/**
 * Per-pose asset manifest.
 *
 * All nine poses ship as final WebP assets in `public/mascot/`. The
 * placeholder SVGs remain in that folder as a fallback; to use one for a pose,
 * change its entry back to `"svg"`.
 */
export const MASCOT_MANIFEST: Record<MascotPose, MascotAsset> = {
  "beki-wave": { extension: "webp" },
  "beki-point": { extension: "webp" },
  "beki-camera": { extension: "webp" },
  "beki-book": { extension: "webp" },
  "beki-think": { extension: "webp" },
  "beki-lost": { extension: "webp" },
  "beki-chat": { extension: "webp" },
  "kiti-eat": { extension: "webp" },
  "kiti-happy": { extension: "webp" },
};

export function getMascotExtension(pose: MascotPose): MascotAssetExtension {
  return MASCOT_MANIFEST[pose].extension;
}

export function getMascotSrc(pose: MascotPose): string {
  return `/mascot/${pose}.${getMascotExtension(pose)}`;
}

/** Convenience map of pose to public path, derived from the manifest. */
export const MASCOT_POSE_FILES = Object.fromEntries(
  MASCOT_POSES.map((pose) => [pose, getMascotSrc(pose)]),
) as Record<MascotPose, string>;

export function isMascotPose(value: string): value is MascotPose {
  return (MASCOT_POSES as readonly string[]).includes(value);
}
