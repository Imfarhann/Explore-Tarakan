import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  getMascotSrc,
  isMascotPose,
  MASCOT_MANIFEST,
  MASCOT_POSES,
  type MascotAssetExtension,
} from "./mascot";

const MASCOT_DIR = join(process.cwd(), "public", "mascot");

/** Maximum bytes allowed per shipped mascot asset, by extension. */
const MAX_MASCOT_BYTES: Record<MascotAssetExtension, number> = {
  svg: 30 * 1024,
  webp: 100 * 1024,
};

describe("mascot pose mapping", () => {
  it("maps every pose to the file declared in the manifest", () => {
    expect(MASCOT_POSES).toHaveLength(9);

    for (const pose of MASCOT_POSES) {
      const { extension } = MASCOT_MANIFEST[pose];

      expect(extension === "svg" || extension === "webp").toBe(true);
      expect(getMascotSrc(pose)).toBe(`/mascot/${pose}.${extension}`);
    }
  });

  it("uses webp for every pose in the manifest", () => {
    for (const pose of MASCOT_POSES) {
      expect(
        MASCOT_MANIFEST[pose].extension,
        `${pose} should use its webp asset`,
      ).toBe("webp");
    }
  });

  it("matches every pose-named webp file in public/mascot", () => {
    const poseWebpFiles = readdirSync(MASCOT_DIR)
      .filter((file) => file.toLowerCase().endsWith(".webp"))
      .map((file) => file.slice(0, -".webp".length))
      .filter((name) => isMascotPose(name));

    expect(poseWebpFiles.sort()).toEqual([...MASCOT_POSES].sort());

    for (const pose of poseWebpFiles) {
      expect(getMascotSrc(pose)).toBe(`/mascot/${pose}.webp`);
    }
  });

  it("includes every requested pose including beki-chat", () => {
    expect([...MASCOT_POSES].sort()).toEqual(
      [
        "beki-book",
        "beki-camera",
        "beki-chat",
        "beki-lost",
        "beki-point",
        "beki-think",
        "beki-wave",
        "kiti-eat",
        "kiti-happy",
      ].sort(),
    );
  });

  it("recognises known poses only", () => {
    expect(isMascotPose("beki-wave")).toBe(true);
    expect(isMascotPose("beki-chat")).toBe(true);
    expect(isMascotPose("kiti-happy")).toBe(true);
    expect(isMascotPose("beki-unknown")).toBe(false);
  });

  it("ships the declared file for every pose within its size budget", () => {
    for (const pose of MASCOT_POSES) {
      const { extension } = MASCOT_MANIFEST[pose];
      const fileName = `${pose}.${extension}`;
      const filePath = join(MASCOT_DIR, fileName);
      const maxBytes = MAX_MASCOT_BYTES[extension];

      expect(existsSync(filePath), `${fileName} should exist`).toBe(true);
      expect(
        statSync(filePath).size,
        `${fileName} should be <= ${maxBytes} bytes`,
      ).toBeLessThanOrEqual(maxBytes);
    }
  });
});
