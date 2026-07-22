import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { login, register } from "@/lib/store";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — SCRIPTOR" },
      { name: "description", content: "Sign in or create your SCRIPTOR account to write, comment, and save stories." },
      { property: "og:title", content: "Sign in — SCRIPTOR" },
      { property: "og:description", content: "Sign in or create your SCRIPTOR account." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [hidden, setHidden] = useState(false);
  const navigate = useNavigate();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (mode === "login") {
        login(email, password);
        toast.success("Welcome back!");
      } else {
        if (!username.trim()) throw new Error("Username is required.");
        register(username.trim(), email, password);
        toast.success("Account created!");
      }
      navigate({ to: "/" });
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md items-center px-4 py-10">
      <div className="glass-strong w-full rounded-3xl p-8">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold">
            {mode === "login" ? "Welcome back" : "Join SCRIPTOR"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {mode === "login" ? "Sign in to continue reading and writing." : "Create an account to start publishing."}
          </p>
          {mode === "login" && (
            <p className="mt-3 text-xs text-muted-foreground">
              Demo: <code>ava@scriptor.dev</code> / <code>demo1234</code>
            </p>
          )}
        </div>

        <form onSubmit={submit} className="flex flex-col gap-4">
          {mode === "register" && (
            <div>
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="mt-1 border-white/10 bg-white/5"
                required
              />
            </div>
          )}
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 border-white/10 bg-white/5"
              required
            />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <div className="relative mt-1">
              <Input
                id="password"
                type={hidden ? "password" : "text"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="border-white/10 bg-white/5 pr-10"
                required
                minLength={4}
              />
              <button
                type="button"
                onClick={() => setHidden((v) => !v)}
                aria-label={hidden ? "Show password" : "Hide password"}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:text-foreground"
              >
                {hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <Button type="submit" className="mt-2 w-full">
            {mode === "login" ? "Sign in" : "Create account"}
          </Button>
        </form>

        <div className="mt-4 flex items-center justify-between text-sm">
          <button
            className="text-muted-foreground hover:text-foreground"
            onClick={() => setMode(mode === "login" ? "register" : "login")}
          >
            {mode === "login" ? "Create an account" : "I already have an account"}
          </button>
          <Link to="/forgot-password" className="text-primary hover:underline">
            Forgot password?
          </Link>
        </div>
      </div>
    </div>
  );
}