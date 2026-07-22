import { Link } from "@tanstack/react-router";
import { Heart, MessageCircle, ThumbsUp, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  currentUser,
  toggleLike,
  toggleWishlist,
  useStore,
  type Post,
} from "@/lib/store";
import { useNavigate } from "@tanstack/react-router";

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function BlogCard({ post }: { post: Post }) {
  const user = useStore(currentUser);
  const likes = useStore((s) => s.likes[post.id] ?? []);
  const comments = useStore((s) => s.comments.filter((c) => c.postId === post.id).length);
  const wishlisted = useStore((s) =>
    user ? (s.wishlist[user.id] ?? []).includes(post.id) : false,
  );
  const navigate = useNavigate();

  const liked = user ? likes.includes(user.id) : false;

  const requireAuth = () => {
    if (!user) {
      navigate({ to: "/auth" });
      return false;
    }
    return true;
  };

  return (
    <article className="glass group animate-float-in relative overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl">
      <Link
        to="/blog/$id"
        params={{ id: post.id }}
        className="relative block aspect-[16/10] overflow-hidden"
      >
        <img
          src={post.coverImage}
          alt={post.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <Badge className="absolute left-3 top-3 border-0 bg-primary/80 text-primary-foreground backdrop-blur">
          {post.category}
        </Badge>
      </Link>

      <button
        onClick={(e) => {
          e.preventDefault();
          if (!requireAuth()) return;
          toggleWishlist(post.id, user!.id);
        }}
        aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        className="absolute right-3 top-3 rounded-full bg-black/40 p-2 backdrop-blur transition-all hover:scale-110 hover:bg-black/60"
      >
        <Heart
          className={`h-5 w-5 transition-all ${
            wishlisted ? "fill-red-500 text-red-500" : "text-white"
          }`}
        />
      </button>

      <div className="flex flex-col gap-3 p-5">
        <Link to="/blog/$id" params={{ id: post.id }}>
          <h3 className="line-clamp-2 text-lg font-semibold leading-snug transition-colors group-hover:text-primary">
            {post.title}
          </h3>
        </Link>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="truncate">By {post.authorName}</span>
          <span>{formatDate(post.createdAt)}</span>
        </div>
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <button
              onClick={(e) => {
                e.preventDefault();
                if (!requireAuth()) return;
                toggleLike(post.id, user!.id);
              }}
              className={`flex items-center gap-1 transition-colors hover:text-primary ${
                liked ? "text-primary" : ""
              }`}
            >
              <ThumbsUp className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />
              <span>{likes.length}</span>
            </button>
            <span className="flex items-center gap-1">
              <MessageCircle className="h-4 w-4" />
              {comments}
            </span>
          </div>
          <Link to="/blog/$id" params={{ id: post.id }}>
            <Button size="sm" variant="ghost" className="gap-1 rounded-full hover:bg-primary/20">
              Read <ArrowRight className="h-3 w-3" />
            </Button>
          </Link>
        </div>
      </div>
    </article>
  );
}