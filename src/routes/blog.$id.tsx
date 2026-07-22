import { createFileRoute, Link, useNavigate, useParams } from "@tanstack/react-router";
import {
  currentUser,
  deletePost,
  readingTime,
  toggleLike,
  toggleWishlist,
  useStore,
} from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Heart,
  ThumbsUp,
  Share2,
  Clock,
  Calendar,
  User as UserIcon,
  Pencil,
} from "lucide-react";
import { CommentsSection } from "@/components/comments-section";
import { BlogCard } from "@/components/blog-card";
import { DeletePostButton } from "@/components/delete-post-button";
import { toast } from "sonner";

export const Route = createFileRoute("/blog/$id")({
  component: BlogPage,
});

function BlogPage() {
  const { id } = useParams({ from: "/blog/$id" });
  const post = useStore((s) => s.posts.find((p) => p.id === id));
  const user = useStore(currentUser);
  const likes = useStore((s) => s.likes[id] ?? []);
  const wishlisted = useStore((s) =>
    user ? (s.wishlist[user.id] ?? []).includes(id) : false,
  );
  const related = useStore((s) =>
    s.posts.filter((p) => p.id !== id && p.category === post?.category && !p.draft).slice(0, 3),
  );
  const navigate = useNavigate();

  if (!post) {
    return (
      <div className="mx-auto max-w-4xl p-10 text-center">
        <h1 className="text-2xl font-bold">Article not found</h1>
        <Link to="/" className="mt-4 inline-block text-primary underline">
          Go home
        </Link>
      </div>
    );
  }

  const liked = user ? likes.includes(user.id) : false;
  const isAuthor = user?.id === post.authorId;

  const share = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share) {
        await navigator.share({ title: post.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied to clipboard");
      }
    } catch {}
  };

  const requireAuth = () => {
    if (!user) {
      navigate({ to: "/auth" });
      return false;
    }
    return true;
  };

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 md:px-8">
      <button
        onClick={() => navigate({ to: "/" })}
        className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <div className="glass-strong overflow-hidden rounded-3xl">
        <img src={post.coverImage} alt={post.title} className="max-h-[420px] w-full object-cover" />
        <div className="p-6 md:p-10">
          <Badge className="mb-4 border-0 bg-primary/70">{post.category}</Badge>
          <h1 className="text-3xl font-bold leading-tight md:text-5xl">{post.title}</h1>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <UserIcon className="h-4 w-4" /> {post.authorName}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              {new Date(post.createdAt).toLocaleDateString(undefined, {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" /> {readingTime(post.content)} min read
            </span>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <Button
              variant="ghost"
              className={`gap-2 rounded-full bg-white/10 hover:bg-white/20 ${liked ? "text-primary" : ""}`}
              onClick={() => requireAuth() && toggleLike(post.id, user!.id)}
            >
              <ThumbsUp className={`h-4 w-4 ${liked ? "fill-current" : ""}`} /> {likes.length}
            </Button>
            <Button
              variant="ghost"
              className={`gap-2 rounded-full bg-white/10 hover:bg-white/20 ${wishlisted ? "text-red-400" : ""}`}
              onClick={() => requireAuth() && toggleWishlist(post.id, user!.id)}
            >
              <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />{" "}
              {wishlisted ? "Saved" : "Save"}
            </Button>
            <Button
              variant="ghost"
              className="gap-2 rounded-full bg-white/10 hover:bg-white/20"
              onClick={share}
            >
              <Share2 className="h-4 w-4" /> Share
            </Button>
            {isAuthor && (
              <>
                <Link to="/edit/$id" params={{ id: post.id }}>
                  <Button variant="ghost" className="gap-2 rounded-full bg-white/10 hover:bg-white/20">
                    <Pencil className="h-4 w-4" /> Edit
                  </Button>
                </Link>
                <DeletePostButton
                  onConfirm={() => {
                    deletePost(post.id);
                    toast.success("Article deleted");
                    navigate({ to: "/" });
                  }}
                />
              </>
            )}
          </div>

          <div className="prose prose-invert mt-8 max-w-none whitespace-pre-wrap text-base leading-relaxed text-foreground/90">
            {post.content}
          </div>
        </div>
      </div>

      <CommentsSection postId={post.id} />

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-5 text-2xl font-semibold">Related articles</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {related.map((p) => (
              <BlogCard key={p.id} post={p} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}