import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useStore, type Post } from "@/lib/store";
import { BlogCard } from "./blog-card";

export function BlogGrid({ posts: providedPosts, showControls = true }: { posts?: Post[]; showControls?: boolean }) {
  const allPosts = useStore((s) => s.posts.filter((p) => !p.draft));
  const source = providedPosts ?? allPosts;
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("All");

  const categories = useMemo(() => {
    const set = new Set(source.map((p) => p.category));
    return ["All", ...Array.from(set)];
  }, [source]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return source.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.authorName.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q)
      );
    });
  }, [source, query, category]);

  return (
    <div className="flex flex-col gap-6">
      {showControls && (
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search titles, authors, categories…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="border-white/10 bg-white/5 pl-9"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                  category === c
                    ? "bg-primary text-primary-foreground"
                    : "bg-white/10 text-muted-foreground hover:bg-white/20 hover:text-foreground"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      )}
      {filtered.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center text-muted-foreground">
          No articles found.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <BlogCard key={p.id} post={p} />
          ))}
        </div>
      )}
    </div>
  );
}