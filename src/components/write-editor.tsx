import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Upload, Bold, Italic, Heading } from "lucide-react";
import { createPost, updatePost, type Post } from "@/lib/store";

const CATEGORIES = ["Design", "Engineering", "AI", "Lifestyle", "Travel", "Food", "Business", "Culture"];

export function WriteEditor({
  authorId,
  authorName,
  existing,
}: {
  authorId: string;
  authorName: string;
  existing?: Post;
}) {
  const [title, setTitle] = useState(existing?.title ?? "");
  const [category, setCategory] = useState(existing?.category ?? CATEGORIES[0]);
  const [coverImage, setCoverImage] = useState(existing?.coverImage ?? "");
  const [content, setContent] = useState(existing?.content ?? "");
  const navigate = useNavigate();

  const onFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => setCoverImage(reader.result as string);
    reader.readAsDataURL(file);
  };

  const validate = () => {
    if (!title.trim()) return "Title is required.";
    if (!coverImage) return "Please add a cover image.";
    if (!content.trim()) return "Content cannot be empty.";
    return null;
  };

  const save = (draft: boolean) => {
    const err = validate();
    if (err) return toast.error(err);
    if (existing) {
      updatePost(existing.id, { title, category, coverImage, content, draft });
      toast.success("Article updated");
      navigate({ to: "/blog/$id", params: { id: existing.id } });
    } else {
      const post = createPost({ title, category, coverImage, content, authorId, authorName, draft });
      toast.success(draft ? "Draft saved" : "Article published");
      if (draft) navigate({ to: "/profile" });
      else navigate({ to: "/blog/$id", params: { id: post.id } });
    }
  };

  const wrap = (before: string, after = before) => {
    const el = document.getElementById("editor-content") as HTMLTextAreaElement | null;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = content.slice(start, end) || "text";
    const next = content.slice(0, start) + before + selected + after + content.slice(end);
    setContent(next);
  };

  return (
    <div className="glass-strong rounded-3xl p-6 md:p-8">
      <div className="flex flex-col gap-5">
        <div>
          <Label>Title</Label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Give your story a title"
            className="mt-1 border-white/10 bg-white/5 text-lg"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <Label>Category</Label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-white/10 bg-white/5 px-3 text-sm"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c} className="bg-background">
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label>Cover image</Label>
            <label className="mt-1 flex h-9 cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-white/20 bg-white/5 px-3 text-sm text-muted-foreground hover:bg-white/10">
              <Upload className="h-4 w-4" />
              {coverImage ? "Change image" : "Upload image"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
              />
            </label>
          </div>
        </div>

        {coverImage && (
          <img src={coverImage} alt="cover preview" className="max-h-64 w-full rounded-xl object-cover" />
        )}

        <div>
          <Label>Content</Label>
          <div className="mt-1 flex gap-1">
            <Button type="button" size="sm" variant="ghost" onClick={() => wrap("**")} className="h-8">
              <Bold className="h-4 w-4" />
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => wrap("_")} className="h-8">
              <Italic className="h-4 w-4" />
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => wrap("\n## ", "")} className="h-8">
              <Heading className="h-4 w-4" />
            </Button>
          </div>
          <Textarea
            id="editor-content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Tell your story…"
            className="mt-2 min-h-[320px] border-white/10 bg-white/5 font-mono text-sm leading-relaxed"
          />
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="ghost" className="bg-white/10 hover:bg-white/20" onClick={() => save(true)}>
            Save draft
          </Button>
          <Button onClick={() => save(false)}>{existing ? "Update" : "Publish"}</Button>
        </div>
      </div>
    </div>
  );
}