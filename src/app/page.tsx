import Hero from "@/components/sections/Hero";
import HomeTabs from "@/components/sections/HomeTabs";
import { getAllBlogs } from "@/lib/blogs";
import { getAllResearch } from "@/lib/research";

export default function Home() {
  const allBlogs = getAllBlogs();
  const featuredBlogs = allBlogs.slice(0, 3);
  const allResearch = getAllResearch();
  const featuredResearch = allResearch.slice(0, 3);

  return (
    <main>
      <Hero />
      <HomeTabs
        posts={featuredBlogs}
        totalCount={allBlogs.length}
        research={featuredResearch}
        totalResearchCount={allResearch.length}
      />
    </main>
  );
}
