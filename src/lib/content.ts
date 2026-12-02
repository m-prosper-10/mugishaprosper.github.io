import fs from "node:fs";
import path from "node:path";

export type FrontmatterValue = string | boolean | string[];

export function parseFrontmatter(raw: string): {
  data: Record<string, FrontmatterValue>;
  content: string;
} {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) {
    return { data: {}, content: raw.trim() };
  }

  const [, yamlBlock, content] = match;
  const data: Record<string, FrontmatterValue> = {};
  let currentArrayKey: string | null = null;

  for (const line of yamlBlock.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    if (trimmed.startsWith("- ") && currentArrayKey) {
      const val = trimmed.slice(2).trim().replace(/^["']|["']$/g, "");
      const arr = data[currentArrayKey];
      if (Array.isArray(arr)) {
        arr.push(val);
      }
      continue;
    }

    const colonIndex = line.indexOf(":");
    if (colonIndex === -1) continue;

    const key = line.slice(0, colonIndex).trim();
    const rawValue = line.slice(colonIndex + 1).trim();

    if (!rawValue) {
      currentArrayKey = key;
      data[key] = [];
      continue;
    }

    currentArrayKey = null;

    if (rawValue === "true") {
      data[key] = true;
    } else if (rawValue === "false") {
      data[key] = false;
    } else if (rawValue.startsWith("[") && rawValue.endsWith("]")) {
      data[key] = rawValue
        .slice(1, -1)
        .split(",")
        .map((item) => item.trim().replace(/^["']|["']$/g, ""))
        .filter(Boolean);
    } else {
      data[key] = rawValue.replace(/^["']|["']$/g, "");
    }
  }

  return { data, content: content.trim() };
}

export function calculateReadingTime(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
}

export function formatDate(dateString: string): string {
  const parsed = new Date(`${dateString}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return dateString;
  }
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    timeZone: "UTC",
  });
}

export function listMarkdownFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) {
    return [];
  }

  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".mdx") || file.endsWith(".md"));
}

export function readMarkdownFile(
  dir: string,
  filename: string
): { slug: string; data: Record<string, FrontmatterValue>; content: string } | null {
  const fullPath = path.join(dir, filename);
  if (!fs.existsSync(fullPath)) {
    return null;
  }

  const raw = fs.readFileSync(fullPath, "utf-8");
  const { data, content } = parseFrontmatter(raw);
  const slug = filename.replace(/\.mdx?$/, "");

  return { slug, data, content };
}

export function readMarkdownBySlug(
  dir: string,
  slug: string
): { slug: string; data: Record<string, FrontmatterValue>; content: string } | null {
  return (
    readMarkdownFile(dir, `${slug}.mdx`) ?? readMarkdownFile(dir, `${slug}.md`)
  );
}
