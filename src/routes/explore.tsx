import { createFileRoute } from "@tanstack/react-router";
import { BlogGrid } from "@/components/blog-grid";

export const Route = createFileRoute("/explore")({
  head: () => ({
    meta: [
      { title: "Explore — SCRIPTOR" },
      { name: "description", content: "Browse every story on SCRIPTOR. Filter by category, search by author or content." },
      { property: "og:title", content: "Explore — SCRIPTOR" },
      { property: "og:description", content: "Browse every story on SCRIPTOR." },
    ],
  }),
  component: Explore,
});

function Explore() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-8">
      <h1 className="mb-6 text-3xl font-bold md:text-4xl">Explore</h1>
      <BlogGrid />
    </div>
  );
}