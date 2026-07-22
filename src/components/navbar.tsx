import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Menu, X, PenSquare, Home, Compass, Heart, User, LogOut, LogIn } from "lucide-react";
import { useState } from "react";
import { currentUser, logout, useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";

const links = [
  { to: "/", label: "Home", icon: Home },
  { to: "/explore", label: "Explore", icon: Compass },
  { to: "/write", label: "Write", icon: PenSquare },
  { to: "/wishlist", label: "Wishlist", icon: Heart },
  { to: "/profile", label: "Profile", icon: User },
] as const;

export function Navbar() {
  const user = useStore(currentUser);
  const path = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate({ to: "/auth" });
  };

  return (
    <header className="sticky top-0 z-50 w-full">
      <div className="glass-strong">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-8">
          <Link to="/" className="flex items-center gap-2 text-lg font-bold tracking-tight">
            <span>✒️</span>
            <span className="gradient-text text-xl">SCRIPTOR</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {links.map((l) => {
              const active = l.to === "/" ? path === "/" : path.startsWith(l.to);
              return (
                <Link
                  key={l.to}
                  to={l.to}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
                    active
                      ? "bg-primary/25 text-foreground"
                      : "text-muted-foreground hover:bg-white/10 hover:text-foreground"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
            {user ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="ml-2 rounded-full text-muted-foreground hover:text-foreground"
              >
                <LogOut className="mr-1 h-4 w-4" /> Logout
              </Button>
            ) : (
              <Link to="/auth" className="ml-2">
                <Button size="sm" className="rounded-full">
                  <LogIn className="mr-1 h-4 w-4" /> Sign in
                </Button>
              </Link>
            )}
          </nav>

          <button
            className="rounded-full bg-white/10 p-2 md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {open && (
          <div className="border-t border-white/10 px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1">
              {links.map((l) => {
                const Icon = l.icon;
                return (
                  <Link
                    key={l.to}
                    to={l.to}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-white/10"
                  >
                    <Icon className="h-4 w-4" /> {l.label}
                  </Link>
                );
              })}
              {user ? (
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-white/10"
                >
                  <LogOut className="h-4 w-4" /> Logout
                </button>
              ) : (
                <Link
                  to="/auth"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-white/10"
                >
                  <LogIn className="h-4 w-4" /> Sign in
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}