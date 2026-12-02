import type { Metadata } from "next";
import BlogsArchiveClient from "@/components/BlogsArchiveClient";
import { getAllBlogs } from "@/lib/blogs";
import { siteConfig } from "@/lib/data";

export const metadata: Metadata = {
  title: `Writing — ${siteConfig.name}`,
  description: `Articles and technical notes on AI engineering, machine learning, and software architecture by ${siteConfig.name}.`,
};

export default function BlogsPage() {
  const posts = getAllBlogs();

  return (
    <main className="container-minimal pt-10 sm:pt-16 pb-8">
      <header className="space-y-4 pb-10 sm:pb-12 border-b border-border/70">
        <div className="flex items-baseline justify-between gap-4">
          <h1 className="type-page-title">Writing</h1>
          <span className="font-mono type-meta text-muted-foreground/80">
            {posts.length} {posts.length === 1 ? "Essay" : "Essays"}
          </span>
        </div>
        <p className="type-lead text-muted-foreground">
          Personal notes and first-principles lessons across AI engineering,
          systems architecture, DevSecOps, and backend development.
        </p>
      </header>

      {posts.length === 0 ? (
        <p className="py-12 text-muted-foreground">
          No articles published yet.
        </p>
      ) : (
        <BlogsArchiveClient posts={posts} />
      )}
    </main>
  );
}
