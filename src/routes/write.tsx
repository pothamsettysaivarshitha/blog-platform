import { createFileRoute, Navigate } from "@tanstack/react-router";
import { WriteEditor } from "@/components/write-editor";
import { currentUser, useStore } from "@/lib/store";

export const Route = createFileRoute("/write")({
  head: () => ({
    meta: [
      { title: "Write — SCRIPTOR" },
      { name: "description", content: "Publish your next story on SCRIPTOR." },
      { property: "og:title", content: "Write — SCRIPTOR" },
      { property: "og:description", content: "Publish your next story." },
    ],
  }),
  component: WritePage,
});

function WritePage() {
  const user = useStore(currentUser);
  if (!user) return <Navigate to="/auth" />;
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 md:px-8">
      <h1 className="mb-6 text-3xl font-bold md:text-4xl">Write a new story</h1>
      <WriteEditor authorId={user.id} authorName={user.username} />
    </div>
  );
}