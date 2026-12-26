import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

type MessageNode = string | number | boolean | null | MessageNode[] | MessageTree;

type MessageTree = { [key: string]: MessageNode };

function collectKeys(node: MessageNode, prefix = ""): string[] {
  if (Array.isArray(node)) {
    return node.flatMap((item, index) =>
      collectKeys(item, `${prefix}[${index}]`),
    );
  }

  if (node !== null && typeof node === "object") {
    return Object.entries(node).flatMap(([key, child]) =>
      collectKeys(child, prefix ? `${prefix}.${key}` : key),
    );
  }

  return [prefix];
}

function collectStringLeaves(node: MessageNode): string[] {
  if (Array.isArray(node)) {
    return node.flatMap(collectStringLeaves);
  }

  if (node !== null && typeof node === "object") {
    return Object.values(node).flatMap(collectStringLeaves);
  }

  return typeof node === "string" ? [node] : [];
}

function readMessages(locale: "id" | "en"): MessageTree {
  const file = path.join(process.cwd(), "messages", `${locale}.json`);

  return JSON.parse(readFileSync(file, "utf8")) as MessageTree;
}

describe("message catalogs", () => {
  const id = readMessages("id");
  const en = readMessages("en");

  it("has exactly the same translation keys in id.json and en.json", () => {
    const idKeys = collectKeys(id).sort();
    const enKeys = collectKeys(en).sort();

    expect(enKeys).toEqual(idKeys);
  });

  it("has retired the unused Placeholder namespace", () => {
    expect(id).not.toHaveProperty("Placeholder");
    expect(en).not.toHaveProperty("Placeholder");
  });

  it("does not contain empty or whitespace-only strings", () => {
    for (const [locale, messages] of [
      ["id", id],
      ["en", en],
    ] as const) {
      const empty = collectStringLeaves(messages).filter(
        (value) => value.trim().length === 0,
      );

      expect(empty, `empty strings in ${locale}.json`).toEqual([]);
    }
  });
});
