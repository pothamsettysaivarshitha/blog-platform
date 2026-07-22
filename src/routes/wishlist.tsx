import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { currentUser, useStore } from "@/lib/store";
import { BlogCard } from "@/components/blog-card";

export const Route = createFileRoute("/wishlist")({
  head: () => ({
    meta: [
      { title: "Wishlist — SCRIPTOR" },
      { name: "description", content: "Your saved SCRIPTOR articles, all in one place." },
      { property: "og:title", content: "Wishlist — SCRIPTOR" },
      { property: "og:description", content: "Your saved SCRIPTOR articles." },
    ],
  }),
  component: WishlistPage,
});

function WishlistPage() {
  const user = useStore(currentUser);
  const saved = useStore((s) => {
    if (!user) return [];
    const ids = s.wishlist[user.id] ?? [];
    return s.posts.filter((p) => ids.includes(p.id));
  });

  if (!user) return <Navigate to="/auth" />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-8">
      <h1 className="mb-6 text-3xl font-bold md:text-4xl">Your wishlist</h1>
      {saved.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center text-muted-foreground">
          No saved articles.{" "}
          <Link to="/" className="text-primary underline">
            Discover some
          </Link>
          .
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {saved.map((p) => (
            <BlogCard key={p.id} post={p} />
          ))}
        </div>
      )}
    </div>
  );
}