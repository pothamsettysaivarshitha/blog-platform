import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  addComment,
  currentUser,
  deleteComment,
  editComment,
  useStore,
} from "@/lib/store";
import { Pencil, Trash2, Check, X } from "lucide-react";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";

function formatDT(ts: number) {
  const d = new Date(ts);
  return `${d.toLocaleDateString()} · ${d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}`;
}

export function CommentsSection({ postId }: { postId: string }) {
  const user = useStore(currentUser);
  const comments = useStore((s) =>
    s.comments.filter((c) => c.postId === postId).sort((a, b) => b.createdAt - a.createdAt),
  );
  const [text, setText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");

  const submit = () => {
    if (!user) return;
    try {
      addComment(postId, user.id, user.username, text);
      setText("");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <section className="glass mt-10 rounded-2xl p-6">
      <h2 className="mb-4 text-xl font-semibold">Comments ({comments.length})</h2>

      {user ? (
        <div className="mb-6 flex flex-col gap-2">
          <Textarea
            placeholder="Share your thoughts…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="border-white/10 bg-white/5"
          />
          <div className="flex justify-end">
            <Button onClick={submit} disabled={!text.trim()}>
              Post comment
            </Button>
          </div>
        </div>
      ) : (
        <div className="glass mb-6 rounded-xl p-4 text-center text-sm text-muted-foreground">
          <Link to="/auth" className="text-primary underline">
            Sign in
          </Link>{" "}
          to join the conversation.
        </div>
      )}

      {comments.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">No comments yet</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {comments.map((c) => {
            const mine = user?.id === c.userId;
            const isEditing = editingId === c.id;
            return (
              <li key={c.id} className="glass animate-float-in rounded-xl p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold">{c.username}</div>
                    <div className="text-xs text-muted-foreground">{formatDT(c.createdAt)}</div>
                  </div>
                  {mine && !isEditing && (
                    <div className="flex gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => {
                          setEditingId(c.id);
                          setEditText(c.text);
                        }}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => deleteComment(c.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  )}
                </div>
                {isEditing ? (
                  <div className="flex flex-col gap-2">
                    <Textarea
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      className="border-white/10 bg-white/5"
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditingId(null)}
                      >
                        <X className="mr-1 h-4 w-4" /> Cancel
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => {
                          try {
                            editComment(c.id, editText);
                            setEditingId(null);
                          } catch (e) {
                            toast.error((e as Error).message);
                          }
                        }}
                      >
                        <Check className="mr-1 h-4 w-4" /> Save
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap text-sm">{c.text}</p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}