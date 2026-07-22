import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { currentUser, deletePost, useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Pencil, Eye } from "lucide-react";
import { DeletePostButton } from "@/components/delete-post-button";
import { toast } from "sonner";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile — SCRIPTOR" },
      { name: "description", content: "Manage your SCRIPTOR articles, drafts, and stats." },
      { property: "og:title", content: "Profile — SCRIPTOR" },
      { property: "og:description", content: "Manage your SCRIPTOR articles and stats." },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const user = useStore(currentUser);
  const posts = useStore((s) => (user ? s.posts.filter((p) => p.authorId === user.id) : []));
  const totalLikes = useStore((s) =>
    user
      ? Object.entries(s.likes).reduce((sum, [pid, arr]) => {
          const p = s.posts.find((pp) => pp.id === pid);
          return p && p.authorId === user.id ? sum + arr.length : sum;
        }, 0)
      : 0,
  );
  const wishlistCount = useStore((s) => (user ? (s.wishlist[user.id] ?? []).length : 0));
  const commentsReceived = useStore((s) =>
    user
      ? s.comments.filter((c) => {
          const p = s.posts.find((pp) => pp.id === c.postId);
          return p && p.authorId === user.id;
        }).length
      : 0,
  );

  if (!user) return <Navigate to="/auth" />;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
      <div className="glass-strong rounded-3xl p-8">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/30 text-2xl font-bold">
            {user.username[0]?.toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold">{user.username}</h1>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          <Stat label="Posts" value={posts.filter((p) => !p.draft).length} />
          <Stat label="Likes" value={totalLikes} />
          <Stat label="Wishlist" value={wishlistCount} />
          <Stat label="Comments" value={commentsReceived} />
        </div>
      </div>

      <h2 className="mb-4 mt-10 text-2xl font-semibold">My posts</h2>
      {posts.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center text-muted-foreground">
          You haven't published anything yet.{" "}
          <Link to="/write" className="text-primary underline">
            Start writing
          </Link>
          .
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {posts.map((post) => (
            <div key={post.id} className="glass flex flex-col gap-4 rounded-2xl p-4 md:flex-row md:items-center">
              <img src={post.coverImage} alt={post.title} className="h-28 w-full rounded-xl object-cover md:w-40" />
              <div className="flex-1">
                <div className="mb-1 flex items-center gap-2">
                  <Badge className="border-0 bg-primary/60">{post.category}</Badge>
                  {post.draft && <Badge variant="outline">Draft</Badge>}
                </div>
                <h3 className="text-lg font-semibold">{post.title}</h3>
                <p className="text-xs text-muted-foreground">
                  {new Date(post.updatedAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link to="/blog/$id" params={{ id: post.id }}>
                  <Button variant="ghost" size="sm" className="gap-1 bg-white/10 hover:bg-white/20">
                    <Eye className="h-4 w-4" /> View
                  </Button>
                </Link>
                <Link to="/edit/$id" params={{ id: post.id }}>
                  <Button variant="ghost" size="sm" className="gap-1 bg-white/10 hover:bg-white/20">
                    <Pencil className="h-4 w-4" /> Edit
                  </Button>
                </Link>
                <DeletePostButton
                  onConfirm={() => {
                    deletePost(post.id);
                    toast.success("Article deleted");
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="glass rounded-2xl p-4 text-center">
      <div className="gradient-text text-2xl font-bold">{value}</div>
      <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
    </div>
  );
}