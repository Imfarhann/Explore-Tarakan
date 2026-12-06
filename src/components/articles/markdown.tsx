import type { ReactNode } from "react";

type MarkdownBlock =
  | { type: "heading"; level: number; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "quote"; text: string }
  | { type: "code"; text: string }
  | { type: "hr" };

const SOURCES_HEADINGS = new Set(["sumber", "sources", "referensi"]);

function isSafeHref(href: string): boolean {
  return (
    /^https?:\/\//i.test(href) ||
    /^mailto:/i.test(href) ||
    href.startsWith("/") ||
    href.startsWith("#")
  );
}

function parseBlocks(markdown: string): MarkdownBlock[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: MarkdownBlock[] = [];
  let paragraph: string[] = [];
  let quote: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let code: string[] | null = null;

  function flushParagraph() {
    if (paragraph.length > 0) {
      blocks.push({ type: "paragraph", text: paragraph.join(" ").trim() });
      paragraph = [];
    }
  }

  function flushQuote() {
    if (quote.length > 0) {
      blocks.push({ type: "quote", text: quote.join(" ").trim() });
      quote = [];
    }
  }

  function flushList() {
    if (list) {
      blocks.push({ type: "list", ordered: list.ordered, items: list.items });
      list = null;
    }
  }

  function flushAll() {
    flushParagraph();
    flushQuote();
    flushList();
  }

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();

    if (code !== null) {
      if (/^```/.test(line.trim())) {
        blocks.push({ type: "code", text: code.join("\n") });
        code = null;
      } else {
        code.push(rawLine);
      }
      continue;
    }

    if (/^```/.test(line.trim())) {
      flushAll();
      code = [];
      continue;
    }

    if (line.trim().length === 0) {
      flushAll();
      continue;
    }

    const heading = /^(#{1,6})\s+(.*)$/.exec(line);

    if (heading) {
      flushAll();
      blocks.push({
        type: "heading",
        level: heading[1].length,
        text: heading[2].trim(),
      });
      continue;
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line.trim())) {
      flushAll();
      blocks.push({ type: "hr" });
      continue;
    }

    const unordered = /^[-*+]\s+(.*)$/.exec(line);

    if (unordered) {
      flushParagraph();
      flushQuote();

      if (!list || list.ordered) {
        flushList();
        list = { ordered: false, items: [] };
      }

      list.items.push(unordered[1].trim());
      continue;
    }

    const ordered = /^\d+\.\s+(.*)$/.exec(line);

    if (ordered) {
      flushParagraph();
      flushQuote();

      if (!list || !list.ordered) {
        flushList();
        list = { ordered: true, items: [] };
      }

      list.items.push(ordered[1].trim());
      continue;
    }

    const quoted = /^>\s?(.*)$/.exec(line);

    if (quoted) {
      flushParagraph();
      flushList();
      quote.push(quoted[1].trim());
      continue;
    }

    flushList();
    flushQuote();
    paragraph.push(line.trim());
  }

  if (code !== null) {
    blocks.push({ type: "code", text: code.join("\n") });
  }

  flushAll();

  return blocks;
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const pattern =
    /(`[^`\n]+`)|(\*\*[^*\n]+\*\*)|(\*[^*\n]+\*)|(\[[^\]\n]+\]\([^)\n]+\))/g;
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let tokenIndex = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${tokenIndex}`;
    tokenIndex += 1;

    if (token.startsWith("`")) {
      nodes.push(
        <code
          key={key}
          className="rounded bg-mangrove/10 px-1.5 py-0.5 font-mono text-[0.9em] text-mangrove"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith("**")) {
      nodes.push(
        <strong key={key} className="font-semibold text-ink">
          {renderInline(token.slice(2, -2), key)}
        </strong>,
      );
    } else if (token.startsWith("*")) {
      nodes.push(
        <em key={key}>{renderInline(token.slice(1, -1), key)}</em>,
      );
    } else {
      const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);

      if (link) {
        const href = link[2].trim();

        if (isSafeHref(href)) {
          const external = /^https?:\/\//i.test(href);
          nodes.push(
            <a
              key={key}
              href={href}
              target={external ? "_blank" : undefined}
              rel={external ? "noopener noreferrer" : undefined}
              className="font-semibold text-mangrove underline underline-offset-2 hover:text-mangrove/80"
            >
              {renderInline(link[1], key)}
            </a>,
          );
        } else {
          nodes.push(link[1]);
        }
      } else {
        nodes.push(token);
      }
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function headingClasses(level: number): string {
  if (level <= 2) {
    return "mt-8 font-heading text-2xl font-bold text-ink";
  }

  if (level === 3) {
    return "mt-6 font-heading text-xl font-semibold text-ink";
  }

  return "mt-5 font-heading text-lg font-semibold text-ink";
}

export function Markdown({ content }: { content: string }) {
  const blocks = parseBlocks(content);

  return (
    <div className="max-w-none">
      {blocks.map((block, index) => {
        const key = `block-${index}`;

        switch (block.type) {
          case "heading": {
            const Tag =
              block.level <= 2 ? "h2" : block.level === 3 ? "h3" : "h4";
            const isSources = SOURCES_HEADINGS.has(
              block.text.toLowerCase(),
            );

            return (
              <Tag
                key={key}
                id={isSources ? "sumber" : undefined}
                className={headingClasses(block.level)}
              >
                {renderInline(block.text, key)}
              </Tag>
            );
          }
          case "paragraph":
            return (
              <p
                key={key}
                className="mt-4 text-base leading-relaxed text-ink/75"
              >
                {renderInline(block.text, key)}
              </p>
            );
          case "list": {
            const Tag = block.ordered ? "ol" : "ul";

            return (
              <Tag
                key={key}
                className={
                  block.ordered
                    ? "mt-3 list-decimal space-y-1.5 pl-5 text-base leading-relaxed text-ink/75"
                    : "mt-3 list-disc space-y-1.5 pl-5 text-base leading-relaxed text-ink/75"
                }
              >
                {block.items.map((item, itemIndex) => (
                  <li key={`${key}-${itemIndex}`}>
                    {renderInline(item, `${key}-${itemIndex}`)}
                  </li>
                ))}
              </Tag>
            );
          }
          case "quote":
            return (
              <blockquote
                key={key}
                className="mt-4 border-l-4 border-crab/40 bg-crab/5 px-4 py-2 text-base leading-relaxed text-ink/75 italic"
              >
                {renderInline(block.text, key)}
              </blockquote>
            );
          case "code":
            return (
              <pre
                key={key}
                className="mt-4 overflow-x-auto rounded-xl bg-mangrove/10 p-4 text-sm leading-relaxed text-ink"
              >
                <code>{block.text}</code>
              </pre>
            );
          case "hr":
            return (
              <hr key={key} className="my-8 border-mangrove/15" />
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
