import { Link } from "@tanstack/react-router";
import { useStore } from "@/lib/store";
import { Flame, Clock, Tag, Users } from "lucide-react";

export function TrendingSidebar() {
  const posts = useStore((s) => s.posts);
  const likes = useStore((s) => s.likes);

  const trending = [...posts]
    .sort((a, b) => (likes[b.id]?.length ?? 0) - (likes[a.id]?.length ?? 0))
    .slice(0, 4);
  const recent = [...posts].sort((a, b) => b.createdAt - a.createdAt).slice(0, 4);

  const catCounts = new Map<string, number>();
  posts.forEach((p) => catCounts.set(p.category, (catCounts.get(p.category) ?? 0) + 1));
  const categories = [...catCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);

  const authorCounts = new Map<string, { name: string; count: number }>();
  posts.forEach((p) => {
    const cur = authorCounts.get(p.authorId) ?? { name: p.authorName, count: 0 };
    authorCounts.set(p.authorId, { name: p.authorName, count: cur.count + 1 });
  });
  const authors = [...authorCounts.values()].sort((a, b) => b.count - a.count).slice(0, 5);

  return (
    <aside className="flex flex-col gap-6">
      <Block title="Trending" icon={<Flame className="h-4 w-4 text-orange-400" />}>
        {trending.map((p, i) => (
          <Link
            key={p.id}
            to="/blog/$id"
            params={{ id: p.id }}
            className="flex items-start gap-3 rounded-lg p-2 transition-colors hover:bg-white/5"
          >
            <span className="text-lg font-bold text-primary/70">0{i + 1}</span>
            <span className="line-clamp-2 text-sm">{p.title}</span>
          </Link>
        ))}
      </Block>
      <Block title="Recent" icon={<Clock className="h-4 w-4 text-blue-400" />}>
        {recent.map((p) => (
          <Link
            key={p.id}
            to="/blog/$id"
            params={{ id: p.id }}
            className="block rounded-lg p-2 text-sm transition-colors hover:bg-white/5"
          >
            <div className="line-clamp-1">{p.title}</div>
            <div className="text-xs text-muted-foreground">{p.authorName}</div>
          </Link>
        ))}
      </Block>
      <Block title="Categories" icon={<Tag className="h-4 w-4 text-pink-400" />}>
        <div className="flex flex-wrap gap-2">
          {categories.map(([cat, n]) => (
            <span
              key={cat}
              className="rounded-full bg-white/10 px-3 py-1 text-xs"
            >
              {cat} · {n}
            </span>
          ))}
        </div>
      </Block>
      <Block title="Top Authors" icon={<Users className="h-4 w-4 text-green-400" />}>
        {authors.map((a) => (
          <div key={a.name} className="flex items-center justify-between p-2 text-sm">
            <span>{a.name}</span>
            <span className="text-xs text-muted-foreground">{a.count} posts</span>
          </div>
        ))}
      </Block>
    </aside>
  );
}

function Block({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="glass rounded-2xl p-4">
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
        {icon}
        {title}
      </div>
      <div className="flex flex-col gap-1">{children}</div>
    </div>
  );
}