import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { clearSession, getSession, type AuthUser } from "@/lib/auth";

const links = [
  { to: "/", label: "Home" },
  { to: "/explore", label: "Explore Celebrities" },
  { to: "/meet-greet", label: "Meet & Greet" },
  { to: "/fan-cards", label: "Fan Cards" },
  { to: "/dashboard", label: "Dashboard" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const sync = () => setUser(getSession());
    sync();
    window.addEventListener("celebconnect-auth", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("celebconnect-auth", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-4 px-4 sm:h-16 sm:px-6 lg:px-10">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-amber-500 text-black">
            <Star className="size-3.5 fill-current" />
          </span>
          <span className="text-lg font-semibold tracking-tight">CelebConnect</span>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 lg:flex" aria-label="Primary">
          {links.map((l) => (
            <Link
              key={l.label}
              to={l.to}
              className="rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <>
              <span className="hidden text-sm text-muted-foreground sm:inline">
                {user.name.split(" ")[0]}
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="hidden sm:inline-flex"
                onClick={() => clearSession()}
              >
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                <Link to="/sign-in">Sign In</Link>
              </Button>
              <Button asChild size="sm" className="hidden rounded-full sm:inline-flex">
                <Link to="/sign-up">Create Account</Link>
              </Button>
            </>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border px-4 py-3 lg:hidden">
          <nav className="flex flex-col gap-1">
            {links.map((l) => (
              <Link
                key={l.label}
                to={l.to}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-muted"
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="mt-3 flex gap-2">
            {user ? (
              <Button
                variant="outline"
                className="flex-1 rounded-full"
                onClick={() => {
                  clearSession();
                  setOpen(false);
                }}
              >
                Sign out
              </Button>
            ) : (
              <>
                <Button asChild variant="outline" className="flex-1 rounded-full">
                  <Link to="/sign-in" onClick={() => setOpen(false)}>
                    Sign In
                  </Link>
                </Button>
                <Button asChild className="flex-1 rounded-full">
                  <Link to="/sign-up" onClick={() => setOpen(false)}>
                    Create Account
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
