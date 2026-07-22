import { createFileRoute, Navigate, useParams } from "@tanstack/react-router";
import { WriteEditor } from "@/components/write-editor";
import { currentUser, useStore } from "@/lib/store";

export const Route = createFileRoute("/edit/$id")({
  head: () => ({
    meta: [
      { title: "Edit article — SCRIPTOR" },
      { name: "description", content: "Edit your SCRIPTOR article." },
      { property: "og:title", content: "Edit article — SCRIPTOR" },
      { property: "og:description", content: "Edit your SCRIPTOR article." },
    ],
  }),
  component: EditPage,
});

function EditPage() {
  const { id } = useParams({ from: "/edit/$id" });
  const user = useStore(currentUser);
  const post = useStore((s) => s.posts.find((p) => p.id === id));

  if (!user) return <Navigate to="/auth" />;
  if (!post) return <div className="mx-auto max-w-4xl p-10">Article not found.</div>;
  if (post.authorId !== user.id)
    return <div className="mx-auto max-w-4xl p-10">You can only edit your own articles.</div>;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 md:px-8">
      <h1 className="mb-6 text-3xl font-bold md:text-4xl">Edit article</h1>
      <WriteEditor authorId={user.id} authorName={user.username} existing={post} />
    </div>
  );
}