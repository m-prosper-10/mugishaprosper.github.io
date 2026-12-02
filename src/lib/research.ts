import path from "node:path";
import {
  calculateReadingTime,
  formatDate,
  listMarkdownFiles,
  readMarkdownBySlug,
  readMarkdownFile,
  type FrontmatterValue,
} from "@/lib/content";

export interface ResearchItemMeta {
  slug: string;
  title: string;
  subtitle?: string;
  date: string;
  formattedDate: string;
  year: string;
  status: string;
  area: string;
  metrics?: string;
  authors?: string;
  repo?: string;
  summary: string;
  tags: string[];
  readingTime: string;
  published: boolean;
}

export interface ResearchItem extends ResearchItemMeta {
  content: string;
}

const RESEARCH_DIR = path.join(process.cwd(), "content", "research");

function toResearchItemMeta(entry: {
  slug: string;
  data: Record<string, FrontmatterValue>;
  content: string;
}): ResearchItemMeta {
  const { slug, data, content } = entry;
  const title = typeof data.title === "string" ? data.title : slug;
  const subtitle = typeof data.subtitle === "string" ? data.subtitle : undefined;
  const date = typeof data.date === "string" ? data.date : "1970-01-01";
  const year = typeof data.year === "string" ? data.year : date.slice(0, 4);
  const status = typeof data.status === "string" ? data.status : "Active";
  const area = typeof data.area === "string" ? data.area : "Research";
  const metrics = typeof data.metrics === "string" ? data.metrics : undefined;
  const authors = typeof data.authors === "string" ? data.authors : undefined;
  const repo = typeof data.repo === "string" ? data.repo : undefined;
  const summary = typeof data.summary === "string" ? data.summary : "";
  const tags = Array.isArray(data.tags) ? data.tags : [];
  const published = data.published !== false;

  return {
    slug,
    title,
    subtitle,
    date,
    formattedDate: formatDate(date),
    year,
    status,
    area,
    metrics,
    authors,
    repo,
    summary,
    tags,
    readingTime: calculateReadingTime(content),
    published,
  };
}

export function getAllResearch(): ResearchItemMeta[] {
  return listMarkdownFiles(RESEARCH_DIR)
    .map((file) => readMarkdownFile(RESEARCH_DIR, file))
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null)
    .map(toResearchItemMeta)
    .filter((item) => item.published)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getResearchBySlug(slug: string): ResearchItem | null {
  const entry = readMarkdownBySlug(RESEARCH_DIR, slug);
  if (!entry) {
    return null;
  }

  const meta = toResearchItemMeta(entry);
  return meta.published ? { ...meta, content: entry.content } : null;
}
