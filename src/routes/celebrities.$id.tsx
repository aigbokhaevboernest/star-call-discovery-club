import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, BadgeCheck, Heart, MessageCircle, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { talentProfiles } from "@/data/talent";
import { MessageBubble } from "@/components/MessageBubble";
import { getSession, getFavourites, toggleFavourite } from "@/lib/auth";

export const Route = createFileRoute("/celebrities/$id")({
  head: ({ params }) => {
    const person = talentProfiles.find((p) => p.id === params.id);
    const title = person ? `${person.name} · CelebConnect` : "Celebrity · CelebConnect";
    return {
      meta: [
        { title },
        {
          name: "description",
          content: person?.bio || "Celebrity profile on CelebConnect.",
        },
      ],
    };
  },
  component: CelebrityProfilePage,
});

function CelebrityProfilePage() {
  const { id } = Route.useParams();
  const person = talentProfiles.find((p) => p.id === id);
  const navigate = useNavigate();
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const user = getSession();
    if (user && person) setSaved(getFavourites(user.id).includes(person.id));
  }, [person]);

  if (!person) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-xl font-semibold">Celebrity not found</h1>
        <Button asChild className="mt-6 rounded-full">
          <Link to="/">Back home</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1100px] items-center justify-between px-4 sm:px-6">
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Explore
          </Link>
          <Link to="/" className="inline-flex items-center gap-2 font-semibold">
            <span className="flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-amber-300 to-amber-500 text-black">
              <Star className="size-3.5 fill-current" />
            </span>
            CelebConnect
          </Link>
          <span className="w-12" />
        </div>
      </header>

      <main className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6 sm:py-10">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <img
              src={person.image}
              alt={`${person.name}, ${person.category}`}
              className="aspect-[4/5] w-full object-cover"
            />
          </div>

          <div>
            <Badge variant="secondary">{person.category}</Badge>
            <h1 className="mt-3 flex flex-wrap items-center gap-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              {person.name}
              {person.verified && <BadgeCheck className="size-6 text-sky-500" />}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {person.specialty} · {person.country}
            </p>
            <p className="mt-2 text-sm font-medium">{person.availability}</p>
            {person.startingPrice != null && (
              <p className="mt-1 text-sm text-muted-foreground">
                From ${person.startingPrice.toLocaleString()} USD
              </p>
            )}
            <p className="mt-6 max-w-prose leading-relaxed text-muted-foreground">{person.bio}</p>

            <div className="mt-8 flex flex-col gap-2 sm:max-w-sm">
              <Button asChild className="h-11 w-full rounded-full font-semibold">
                <Link to="/book/$id" params={{ id: person.id }}>
                  Book This Celebrity
                </Link>
              </Button>
              <Button asChild variant="secondary" className="h-11 w-full rounded-full">
                <Link
                  to="/messages"
                  search={{ celebrity: person.name, celebrityId: person.id }}
                >
                  <MessageCircle className="size-4" />
                  Message Management Team
                </Link>
              </Button>
              <Button
                variant="outline"
                className="h-11 w-full rounded-full"
                onClick={() => {
                  const user = getSession();
                  if (!user) {
                    void navigate({ to: "/sign-in" });
                    return;
                  }
                  if (!person) return;
                  const next = toggleFavourite(user.id, person.id);
                  setSaved(next.includes(person.id));
                }}
              >
                <Heart className={`size-4 ${saved ? "fill-rose-500 text-rose-500" : ""}`} />
                {saved ? "Saved to favourites" : "Save to Favourites"}
              </Button>
            </div>
          </div>
        </div>
      </main>
      <MessageBubble celebrity={person.name} celebrityId={person.id} />
    </div>
  );
}
