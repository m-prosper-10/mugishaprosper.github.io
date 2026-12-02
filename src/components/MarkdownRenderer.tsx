import type { ReactNode } from "react";
import { MathBlock, MathInline } from "@/components/MathFormula";

function tokenizeInline(text: string): string[] {
  const tokens: string[] = [];
  let i = 0;
  let plainStart = 0;

  const flushPlain = (end: number) => {
    if (end > plainStart) {
      tokens.push(text.slice(plainStart, end));
    }
  };

  while (i < text.length) {
    // 1. Inline code `...`
    if (text[i] === "`") {
      const closeIdx = text.indexOf("`", i + 1);
      if (closeIdx !== -1) {
        flushPlain(i);
        tokens.push(text.slice(i, closeIdx + 1));
        i = closeIdx + 1;
        plainStart = i;
        continue;
      }
    }

    // 2. Inline math $...$ (protecting * and [ inside math from markdown parsing)
    if (text[i] === "$") {
      const closeIdx = text.indexOf("$", i + 1);
      if (closeIdx !== -1 && closeIdx > i + 1) {
        const candidate = text.slice(i + 1, closeIdx);
        // Only treat as math if it doesn't start/end with spaces like "$4.20 in tokens $"
        if (!/^\s|\s$/.test(candidate)) {
          flushPlain(i);
          tokens.push(text.slice(i, closeIdx + 1));
          i = closeIdx + 1;
          plainStart = i;
          continue;
        }
      }
    }

    // 3. Bold **...** (allowing inner $...$ math that might contain *)
    if (text.startsWith("**", i)) {
      let j = i + 2;
      let foundClose = -1;
      while (j < text.length) {
        if (text[j] === "$") {
          const nextDollar = text.indexOf("$", j + 1);
          if (nextDollar !== -1) {
            j = nextDollar + 1;
            continue;
          }
        }
        if (text.startsWith("**", j)) {
          foundClose = j;
          break;
        }
        j++;
      }
      if (foundClose !== -1 && foundClose > i + 2) {
        flushPlain(i);
        tokens.push(text.slice(i, foundClose + 2));
        i = foundClose + 2;
        plainStart = i;
        continue;
      }
    }

    // 4. Italic *...* (allowing inner $...$ math that might contain *)
    if (text[i] === "*") {
      let j = i + 1;
      let foundClose = -1;
      while (j < text.length) {
        if (text[j] === "$") {
          const nextDollar = text.indexOf("$", j + 1);
          if (nextDollar !== -1) {
            j = nextDollar + 1;
            continue;
          }
        }
        if (text[j] === "*") {
          foundClose = j;
          break;
        }
        j++;
      }
      if (foundClose !== -1 && foundClose > i + 1) {
        flushPlain(i);
        tokens.push(text.slice(i, foundClose + 1));
        i = foundClose + 1;
        plainStart = i;
        continue;
      }
    }

    // 5. Link [label](href)
    if (text[i] === "[") {
      const linkMatch = text.slice(i).match(/^\[([^\]]+)\]\(([^)]+)\)/);
      if (linkMatch) {
        flushPlain(i);
        tokens.push(linkMatch[0]);
        i += linkMatch[0].length;
        plainStart = i;
        continue;
      }
    }

    i++;
  }

  flushPlain(text.length);
  return tokens;
}

function renderInline(text: string): ReactNode[] {
  const tokens = tokenizeInline(text);

  return tokens.map((token, idx) => {
    if (token.startsWith("`") && token.endsWith("`") && token.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 text-[0.875em] font-mono bg-muted text-foreground border border-border break-words"
        >
          {token.slice(1, -1)}
        </code>
      );
    }

    if (token.startsWith("$") && token.endsWith("$") && token.length >= 3) {
      return <MathInline key={idx} tex={token.slice(1, -1)} />;
    }

    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-foreground">
          {renderInline(token.slice(2, -2))}
        </strong>
      );
    }

    if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
      return (
        <em key={idx} className="italic">
          {renderInline(token.slice(1, -1))}
        </em>
      );
    }

    const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      const isExternal = href.startsWith("http");
      return (
        <a
          key={idx}
          href={href}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          className="text-foreground font-medium underline decoration-1 underline-offset-4 hover:text-muted-foreground transition-colors break-words"
        >
          {label}
        </a>
      );
    }

    return token;
  });
}

function consumeMathBlock(
  lines: string[],
  startIndex: number
): { tex: string; nextIndex: number } {
  const firstTrimmed = lines[startIndex].trim();
  if (firstTrimmed.endsWith("$$") && firstTrimmed.length > 4) {
    return {
      tex: firstTrimmed.slice(2, -2).trim(),
      nextIndex: startIndex + 1,
    };
  }

  const mathLines: string[] = [];
  if (firstTrimmed.length > 2) {
    mathLines.push(firstTrimmed.slice(2));
  }

  let idx = startIndex + 1;
  while (idx < lines.length && !lines[idx].trim().endsWith("$$")) {
    mathLines.push(lines[idx]);
    idx++;
  }

  if (idx < lines.length) {
    const closingLine = lines[idx].trim();
    if (closingLine.length > 2) {
      mathLines.push(closingLine.slice(0, -2));
    }
    idx++;
  }

  return { tex: mathLines.join("\n").trim(), nextIndex: idx };
}

export default function MarkdownRenderer({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);
  const elements: ReactNode[] = [];

  let i = 0;
  let keyCounter = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Display Math Block ($$ ... $$)
    if (trimmed.startsWith("$$")) {
      const { tex, nextIndex } = consumeMathBlock(lines, i);
      elements.push(<MathBlock key={`math-${keyCounter++}`} tex={tex} />);
      i = nextIndex;
      continue;
    }

    // Code block
    if (trimmed.startsWith("```")) {
      const language = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // Skip closing ```

      elements.push(
        <div
          key={`code-${keyCounter++}`}
          className="my-5 border border-border bg-muted/50 overflow-x-auto"
        >
          {language && (
            <div className="px-3.5 py-1.5 border-b border-border font-mono type-eyebrow text-muted-foreground">
              {language}
            </div>
          )}
          <pre className="p-3.5 text-[0.875rem] font-mono leading-[1.65] text-foreground overflow-x-auto">
            <code>{codeLines.join("\n")}</code>
          </pre>
        </div>
      );
      continue;
    }

    // Headings
    if (trimmed.startsWith("### ")) {
      elements.push(
        <h3
          key={`h3-${keyCounter++}`}
          className="mt-7 mb-2.5 text-xl font-bold text-foreground tracking-[-0.02em] leading-[1.25] max-w-[42ch]"
        >
          {renderInline(trimmed.slice(4))}
        </h3>
      );
      i++;
      continue;
    }

    if (trimmed.startsWith("## ")) {
      elements.push(
        <h2
          key={`h2-${keyCounter++}`}
          className="mt-9 mb-3 text-2xl sm:text-[1.75rem] font-bold text-foreground tracking-[-0.025em] leading-[1.2] max-w-[38ch]"
        >
          {renderInline(trimmed.slice(3))}
        </h2>
      );
      i++;
      continue;
    }

    if (trimmed.startsWith("# ")) {
      elements.push(
        <h1
          key={`h1-${keyCounter++}`}
          className="mt-9 mb-3 text-3xl sm:text-4xl font-bold text-foreground tracking-[-0.03em] leading-[1.15] max-w-[32ch]"
        >
          {renderInline(trimmed.slice(2))}
        </h1>
      );
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quoteLines.push(lines[i].trim().slice(2));
        i++;
      }
      elements.push(
        <blockquote
          key={`quote-${keyCounter++}`}
          className="my-5 pl-4 border-l-2 border-foreground text-foreground/90 italic text-base sm:text-[1.0625rem] leading-[1.7] prose-measure"
        >
          {renderInline(quoteLines.join(" "))}
        </blockquote>
      );
      continue;
    }

    // Unordered list
    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      const items: string[] = [];
      while (
        i < lines.length &&
        (lines[i].trim().startsWith("- ") || lines[i].trim().startsWith("* "))
      ) {
        items.push(lines[i].trim().slice(2));
        i++;
      }
      elements.push(
        <ul
          key={`ul-${keyCounter++}`}
          className="my-4 space-y-2.5 list-disc list-outside pl-5 text-base sm:text-[1.0625rem] text-muted-foreground leading-[1.72] prose-measure"
        >
          {items.map((item, idx) => (
            <li key={idx} className="pl-1">
              {renderInline(item)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list (supporting indented display math blocks within list items)
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: { text: string; mathBlocks: string[] }[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        const text = lines[i].trim().replace(/^\d+\.\s+/, "");
        const mathBlocks: string[] = [];
        i++;

        while (
          i < lines.length &&
          /^\s+/.test(lines[i]) &&
          lines[i].trim().startsWith("$$")
        ) {
          const { tex, nextIndex } = consumeMathBlock(lines, i);
          mathBlocks.push(tex);
          i = nextIndex;
        }

        items.push({ text, mathBlocks });
      }
      elements.push(
        <ol
          key={`ol-${keyCounter++}`}
          className="my-4 space-y-3 list-decimal list-outside pl-5 text-base sm:text-[1.0625rem] text-muted-foreground leading-[1.72] prose-measure"
        >
          {items.map((item, idx) => (
            <li key={idx} className="pl-1">
              {renderInline(item.text)}
              {item.mathBlocks.map((tex, mIdx) => (
                <MathBlock key={mIdx} tex={tex} />
              ))}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Horizontal rule
    if (trimmed === "---" || trimmed === "***") {
      elements.push(
        <hr key={`hr-${keyCounter++}`} className="my-7 border-border" />
      );
      i++;
      continue;
    }

    // Markdown Table
    if (
      trimmed.startsWith("|") &&
      i + 1 < lines.length &&
      /^\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1].trim())
    ) {
      const parseRow = (rowLine: string) =>
        rowLine
          .trim()
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((cell) => cell.trim());

      const headers = parseRow(trimmed);
      i += 2; // Skip header and separator row
      const rows: string[][] = [];

      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(parseRow(lines[i]));
        i++;
      }

      elements.push(
        <div
          key={`table-${keyCounter++}`}
          className="my-5 overflow-x-auto border border-border/70"
        >
          <table className="w-full text-start border-collapse text-sm tabular-nums">
            <thead>
              <tr className="border-b border-border/70 bg-muted/40 font-mono type-eyebrow text-muted-foreground">
                {headers.map((header, hIdx) => (
                  <th key={hIdx} className="py-2.5 px-3 font-semibold">
                    {renderInline(header)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50 text-muted-foreground leading-[1.55]">
              {rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="py-2.5 px-3 align-top">
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Paragraph
    const paragraphLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      lines[i].trim() !== "---" &&
      lines[i].trim() !== "***" &&
      !lines[i].trim().startsWith("$$") &&
      !lines[i].trim().startsWith("#") &&
      !lines[i].trim().startsWith("```") &&
      !lines[i].trim().startsWith("> ") &&
      !lines[i].trim().startsWith("- ") &&
      !lines[i].trim().startsWith("* ") &&
      !lines[i].trim().startsWith("|") &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paragraphLines.push(lines[i].trim());
      i++;
    }

    elements.push(
      <p
        key={`p-${keyCounter++}`}
        className="my-4 text-base sm:text-[1.0625rem] text-muted-foreground leading-[1.72] prose-measure"
      >
        {renderInline(paragraphLines.join(" "))}
      </p>
    );
  }

  return (
    <article className="space-y-2 min-w-0 max-w-full">{elements}</article>
  );
}
