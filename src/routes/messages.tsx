import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Star } from "lucide-react";
import { ChatWorkspace } from "@/components/chat/ChatWorkspace";

export const Route = createFileRoute("/messages")({
  validateSearch: (search: Record<string, unknown>) => ({
    celebrity: typeof search.celebrity === "string" ? search.celebrity : undefined,
    celebrityId: typeof search.celebrityId === "string" ? search.celebrityId : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Messages · CelebConnect" },
      {
        name: "description",
        content: "Private real-time chat with celebrity management teams.",
      },
    ],
  }),
  component: MessagesPage,
});

function MessagesPage() {
  const { celebrity, celebrityId } = Route.useSearch();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-[4.25rem] max-w-[1440px] items-center gap-3 px-4 sm:px-6 lg:px-10">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Home
          </Link>
          <div className="mx-auto flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-amber-300 to-amber-500 text-black">
              <Star className="size-3.5 fill-current" />
            </span>
            <span className="font-display text-lg font-semibold">CelebConnect</span>
          </div>
          <span className="w-16" />
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-3 py-4 sm:px-6 sm:py-6 lg:px-10">
        <ChatWorkspace
          initialCelebrityName={celebrity}
          initialCelebrityId={celebrityId}
        />
      </main>
    </div>
  );
}
