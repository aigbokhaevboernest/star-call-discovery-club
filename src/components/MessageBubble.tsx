import { Link } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";

/** Floating "Message team" bubble. Rendered only on celebrity profile pages. */
export function MessageBubble({
  celebrity,
  celebrityId,
}: {
  celebrity: string;
  celebrityId: string;
}) {
  return (
    <Link
      to="/messages"
      search={{ celebrity, celebrityId }}
      className="message-bubble fixed bottom-5 right-5 z-[60] flex items-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition hover:scale-[1.03] hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      aria-label={`Message ${celebrity}'s management team`}
    >
      <span className="flex size-8 items-center justify-center rounded-full bg-white/20">
        <MessageCircle className="size-4" />
      </span>
      <span className="hidden sm:inline">Message team</span>
    </Link>
  );
}
