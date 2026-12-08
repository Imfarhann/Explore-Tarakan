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
 * Every pose defaults to the placeholder SVG so the site keeps working.
 * To upgrade a single pose, place `public/mascot/<pose>.webp` (640x640,
 * transparent background, no floor shadow) and change its entry to `webp`.
 */
export const MASCOT_MANIFEST: Record<MascotPose, MascotAsset> = {
  "beki-wave": { extension: "webp" },
  "beki-point": { extension: "svg" },
  "beki-camera": { extension: "svg" },
  "beki-book": { extension: "svg" },
  "beki-think": { extension: "svg" },
  "beki-lost": { extension: "svg" },
  "beki-chat": { extension: "svg" },
  "kiti-eat": { extension: "svg" },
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
