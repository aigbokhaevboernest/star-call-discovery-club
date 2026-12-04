import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { MessageCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getSession } from "@/lib/auth";

/**
 * Fixed floating management chat bubble.
 * Stays bottom-right, above content, does not overlap nav.
 */
export function FloatingChat() {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const user = getSession();

  // Hide on auth pages and full messages workspace
  if (pathname === "/sign-in" || pathname === "/sign-up" || pathname === "/messages") {
    return null;
  }

  return (
    <div className="pointer-events-none fixed bottom-5 right-4 z-[60] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open && (
        <div className="pointer-events-auto w-[min(100vw-2rem,340px)] overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
          <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-3">
            <div>
              <p className="text-sm font-semibold">Management team</p>
              <p className="text-xs text-muted-foreground">Usually replies within a few hours</p>
            </div>
            <button
              type="button"
              aria-label="Close chat"
              className="rounded-full p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              onClick={() => setOpen(false)}
            >
              <X className="size-4" />
            </button>
          </div>
          <div className="space-y-3 p-4">
            <p className="text-sm text-muted-foreground">
              Message a celebrity management team about bookings, meet and greets, or fan cards.
            </p>
            {user ? (
              <Button asChild className="w-full rounded-full">
                <Link to="/messages" onClick={() => setOpen(false)}>
                  Open inbox
                </Link>
              </Button>
            ) : (
              <div className="space-y-2">
                <Button asChild className="w-full rounded-full">
                  <Link to="/sign-in" onClick={() => setOpen(false)}>
                    Sign in to message
                  </Link>
                </Button>
                <Button asChild variant="outline" className="w-full rounded-full">
                  <Link to="/sign-up" onClick={() => setOpen(false)}>
                    Create account
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      <button
        type="button"
        aria-label={open ? "Close management chat" : "Open management chat"}
        onClick={() => setOpen((v) => !v)}
        className="pointer-events-auto flex size-14 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-black shadow-lg transition hover:scale-105 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2"
      >
        {open ? <X className="size-6" /> : <MessageCircle className="size-6" />}
      </button>
    </div>
  );
}
