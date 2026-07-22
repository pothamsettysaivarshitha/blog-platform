import { createFileRoute, Link } from "@tanstack/react-router";
import { BlogGrid } from "@/components/blog-grid";
import { TrendingSidebar } from "@/components/sidebar-trending";
import { Button } from "@/components/ui/button";
import { PenSquare, Sparkles } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SCRIPTOR — Discover stories worth reading" },
      { name: "description", content: "Explore fresh stories, trending writers, and ideas that move — all on SCRIPTOR." },
      { property: "og:title", content: "SCRIPTOR — Discover stories worth reading" },
      { property: "og:description", content: "Explore fresh stories, trending writers, and ideas that move." },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-8">
      <section className="glass-strong mb-10 overflow-hidden rounded-3xl p-8 md:p-12">
        <div className="flex items-center gap-2 text-sm text-primary">
          <Sparkles className="h-4 w-4" /> Welcome to SCRIPTOR
        </div>
        <h1 className="mt-3 text-4xl font-bold tracking-tight md:text-6xl">
          Where <span className="gradient-text">ideas</span> find their voice.
        </h1>
        <p className="mt-4 max-w-2xl text-muted-foreground md:text-lg">
          A modern home for writers and readers. Publish beautifully, discover boldly,
          and follow the conversations that matter.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/write">
            <Button size="lg" className="rounded-full">
              <PenSquare className="mr-2 h-4 w-4" /> Start writing
            </Button>
          </Link>
          <Link to="/explore">
            <Button size="lg" variant="ghost" className="rounded-full bg-white/10 hover:bg-white/20">
              Explore stories
            </Button>
          </Link>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          <h2 className="mb-5 text-2xl font-semibold">Latest stories</h2>
          <BlogGrid />
        </div>
        <TrendingSidebar />
      </div>
    </div>
  );
}
