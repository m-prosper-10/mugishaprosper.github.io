import path from "node:path";
import {
  calculateReadingTime,
  formatDate,
  listMarkdownFiles,
  readMarkdownBySlug,
  readMarkdownFile,
  type FrontmatterValue,
} from "@/lib/content";

export interface BlogPostMeta {
  slug: string;
  title: string;
  date: string;
  formattedDate: string;
  summary: string;
  tags: string[];
  readingTime: string;
  published: boolean;
}

export interface BlogPost extends BlogPostMeta {
  content: string;
}

const BLOGS_DIR = path.join(process.cwd(), "content", "blogs");

function toBlogPostMeta(entry: {
  slug: string;
  data: Record<string, FrontmatterValue>;
  content: string;
}): BlogPostMeta {
  const { slug, data, content } = entry;
  const title = typeof data.title === "string" ? data.title : slug;
  const date = typeof data.date === "string" ? data.date : "1970-01-01";
  const summary = typeof data.summary === "string" ? data.summary : "";
  const tags = Array.isArray(data.tags) ? data.tags : [];
  const published = data.published !== false;

  return {
    slug,
    title,
    date,
    formattedDate: formatDate(date),
    summary,
    tags,
    readingTime: calculateReadingTime(content),
    published,
  };
}

export function getAllBlogs(): BlogPostMeta[] {
  return listMarkdownFiles(BLOGS_DIR)
    .map((file) => readMarkdownFile(BLOGS_DIR, file))
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null)
    .map(toBlogPostMeta)
    .filter((post) => post.published)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getBlogBySlug(slug: string): BlogPost | null {
  const entry = readMarkdownBySlug(BLOGS_DIR, slug);
  if (!entry) {
    return null;
  }

  const meta = toBlogPostMeta(entry);
  return meta.published ? { ...meta, content: entry.content } : null;
}
