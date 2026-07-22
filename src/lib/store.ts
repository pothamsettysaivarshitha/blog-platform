import { useRef, useSyncExternalStore } from "react";

export type User = {
  id: string;
  username: string;
  email: string;
  password: string;
};

export type Comment = {
  id: string;
  postId: string;
  userId: string;
  username: string;
  text: string;
  createdAt: number;
};

export type Post = {
  id: string;
  title: string;
  category: string;
  coverImage: string;
  content: string;
  authorId: string;
  authorName: string;
  createdAt: number;
  updatedAt: number;
  draft?: boolean;
};

type State = {
  users: User[];
  currentUserId: string | null;
  posts: Post[];
  likes: Record<string, string[]>; // postId -> userIds
  wishlist: Record<string, string[]>; // userId -> postIds
  comments: Comment[];
};

const KEY = "scriptor:v1";

const SAMPLE_IMAGES = [
  "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1600&q=80",
  "https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=1600&q=80",
  "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1600&q=80",
  "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1600&q=80",
  "https://images.unsplash.com/photo-1481487196290-c152efe083f5?w=1600&q=80",
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=80",
];

function seed(): State {
  const demoUser: User = {
    id: "demo-user",
    username: "Ava Writer",
    email: "ava@scriptor.dev",
    password: "demo1234",
  };
  const now = Date.now();
  const posts: Post[] = [
    {
      id: "p1",
      title: "The Quiet Revolution of Design Systems",
      category: "Design",
      coverImage: SAMPLE_IMAGES[0],
      content:
        "Design systems used to be a luxury. Today they are the backbone of every serious product team.\n\nFrom tokens to components, they translate brand intent into reliable interfaces. In this article we unpack the anatomy of a modern design system, why teams keep rebuilding them, and how to know when yours has outgrown its first version.\n\nA good system feels invisible. It removes decisions, not creativity.",
      authorId: demoUser.id,
      authorName: demoUser.username,
      createdAt: now - 86400000 * 3,
      updatedAt: now - 86400000 * 3,
    },
    {
      id: "p2",
      title: "Writing Code That Reads Like Prose",
      category: "Engineering",
      coverImage: SAMPLE_IMAGES[1],
      content:
        "The best codebases feel like a conversation. Names carry meaning, structure carries intent, and every function invites you to keep reading.\n\nWe'll look at three habits that separate readable code from clever code, and how to build them into your daily practice.",
      authorId: demoUser.id,
      authorName: demoUser.username,
      createdAt: now - 86400000 * 6,
      updatedAt: now - 86400000 * 6,
    },
    {
      id: "p3",
      title: "Slow Mornings, Sharper Ideas",
      category: "Lifestyle",
      coverImage: SAMPLE_IMAGES[2],
      content:
        "The morning routine industry sells urgency. But the sharpest thinkers I know protect the first hour of their day like a fortress.\n\nHere is what a slow, deliberate morning has done for my writing — and how to build one that fits your life.",
      authorId: demoUser.id,
      authorName: demoUser.username,
      createdAt: now - 86400000 * 10,
      updatedAt: now - 86400000 * 10,
    },
    {
      id: "p4",
      title: "A Field Guide to Prompt Engineering",
      category: "AI",
      coverImage: SAMPLE_IMAGES[3],
      content:
        "Prompting is a craft, not a trick. Good prompts specify the audience, the shape of the answer, and the constraints that matter.\n\nThis field guide collects the patterns I reach for weekly, with examples you can steal.",
      authorId: demoUser.id,
      authorName: demoUser.username,
      createdAt: now - 86400000 * 1,
      updatedAt: now - 86400000 * 1,
    },
    {
      id: "p5",
      title: "Notes From a Year of Traveling Light",
      category: "Travel",
      coverImage: SAMPLE_IMAGES[4],
      content:
        "One backpack, twelve countries, and a lot of laundry. A year of minimal travel taught me more about what I actually need than any packing list ever could.",
      authorId: demoUser.id,
      authorName: demoUser.username,
      createdAt: now - 86400000 * 14,
      updatedAt: now - 86400000 * 14,
    },
    {
      id: "p6",
      title: "Cooking as a Creative Practice",
      category: "Food",
      coverImage: SAMPLE_IMAGES[5],
      content:
        "You don't need a recipe. You need a point of view. Cooking becomes creative the moment you start editing what's in front of you.",
      authorId: demoUser.id,
      authorName: demoUser.username,
      createdAt: now - 86400000 * 20,
      updatedAt: now - 86400000 * 20,
    },
  ];
  return {
    users: [demoUser],
    currentUserId: null,
    posts,
    likes: { p1: ["demo-user"], p2: [], p3: ["demo-user"], p4: ["demo-user"], p5: [], p6: [] },
    wishlist: {},
    comments: [
      {
        id: "c1",
        postId: "p1",
        userId: "demo-user",
        username: "Ava Writer",
        text: "Loved this — the invisible-system framing really lands.",
        createdAt: now - 86400000 * 2,
      },
    ],
  };
}

let state: State = seed();
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = { ...seed(), ...JSON.parse(raw), currentUserId: JSON.parse(raw).currentUserId ?? null };
  } catch {}
}

function persist() {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {}
}

function emit() {
  persist();
  listeners.forEach((l) => l());
}

export function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function getState(): State {
  load();
  return state;
}

export function useStore<T>(selector: (s: State) => T): T {
  const cacheRef = useRef<{ has: boolean; value: T }>({ has: false, value: undefined as T });
  const get = () => {
    const next = selector(getState());
    if (cacheRef.current.has && shallowEqual(cacheRef.current.value, next)) {
      return cacheRef.current.value;
    }
    cacheRef.current = { has: true, value: next };
    return next;
  };
  return useSyncExternalStore(subscribe, get, get);
}

function shallowEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || a === null || typeof b !== "object" || b === null) return false;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (!Object.is(a[i], b[i])) return false;
    return true;
  }
  const ak = Object.keys(a as object);
  const bk = Object.keys(b as object);
  if (ak.length !== bk.length) return false;
  for (const k of ak) {
    if (!Object.is((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k])) return false;
  }
  return true;
}

function update(fn: (s: State) => State) {
  load();
  state = fn(state);
  emit();
}

// ---- Auth ----
export function register(username: string, email: string, password: string) {
  load();
  if (state.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    throw new Error("An account with that email already exists.");
  }
  const user: User = { id: crypto.randomUUID(), username, email, password };
  update((s) => ({ ...s, users: [...s.users, user], currentUserId: user.id }));
  return user;
}

export function login(email: string, password: string) {
  load();
  const user = state.users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password,
  );
  if (!user) throw new Error("Invalid email or password.");
  update((s) => ({ ...s, currentUserId: user.id }));
  return user;
}

export function logout() {
  update((s) => ({ ...s, currentUserId: null }));
}

export function resetPassword(email: string, newPassword: string) {
  load();
  const user = state.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) throw new Error("No account found with that email.");
  update((s) => ({
    ...s,
    users: s.users.map((u) => (u.id === user.id ? { ...u, password: newPassword } : u)),
  }));
}

// ---- Posts ----
export function createPost(input: Omit<Post, "id" | "createdAt" | "updatedAt">) {
  const now = Date.now();
  const post: Post = { ...input, id: crypto.randomUUID(), createdAt: now, updatedAt: now };
  update((s) => ({ ...s, posts: [post, ...s.posts] }));
  return post;
}

export function updatePost(id: string, patch: Partial<Post>) {
  update((s) => ({
    ...s,
    posts: s.posts.map((p) => (p.id === id ? { ...p, ...patch, updatedAt: Date.now() } : p)),
  }));
}

export function deletePost(id: string) {
  update((s) => {
    const { [id]: _removed, ...restLikes } = s.likes;
    const wishlist: Record<string, string[]> = {};
    for (const [uid, arr] of Object.entries(s.wishlist)) {
      wishlist[uid] = arr.filter((pid) => pid !== id);
    }
    return {
      ...s,
      posts: s.posts.filter((p) => p.id !== id),
      likes: restLikes,
      wishlist,
      comments: s.comments.filter((c) => c.postId !== id),
    };
  });
}

// ---- Likes ----
export function toggleLike(postId: string, userId: string) {
  update((s) => {
    const cur = s.likes[postId] ?? [];
    const next = cur.includes(userId) ? cur.filter((u) => u !== userId) : [...cur, userId];
    return { ...s, likes: { ...s.likes, [postId]: next } };
  });
}

// ---- Wishlist ----
export function toggleWishlist(postId: string, userId: string) {
  update((s) => {
    const cur = s.wishlist[userId] ?? [];
    const next = cur.includes(postId) ? cur.filter((p) => p !== postId) : [...cur, postId];
    return { ...s, wishlist: { ...s.wishlist, [userId]: next } };
  });
}

// ---- Comments ----
export function addComment(postId: string, userId: string, username: string, text: string) {
  const trimmed = text.trim();
  if (!trimmed) throw new Error("Comment cannot be empty.");
  const comment: Comment = {
    id: crypto.randomUUID(),
    postId,
    userId,
    username,
    text: trimmed,
    createdAt: Date.now(),
  };
  update((s) => ({ ...s, comments: [...s.comments, comment] }));
}

export function editComment(id: string, text: string) {
  const trimmed = text.trim();
  if (!trimmed) throw new Error("Comment cannot be empty.");
  update((s) => ({
    ...s,
    comments: s.comments.map((c) => (c.id === id ? { ...c, text: trimmed } : c)),
  }));
}

export function deleteComment(id: string) {
  update((s) => ({ ...s, comments: s.comments.filter((c) => c.id !== id) }));
}

// ---- Selectors ----
export function currentUser(s: State) {
  return s.currentUserId ? (s.users.find((u) => u.id === s.currentUserId) ?? null) : null;
}

export function readingTime(content: string) {
  const words = content.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}