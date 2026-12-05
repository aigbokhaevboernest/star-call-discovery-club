import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { MapPin, Search, Users, Video } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { meetGreetPackages } from "@/data/meet-greets";

export const Route = createFileRoute("/meet-greet")({
  head: () => ({
    meta: [
      { title: "Meet & Greet · CelebConnect" },
      {
        name: "description",
        content:
          "Browse verified meet-and-greet packages. Access depends on confirmed availability and remaining slots.",
      },
    ],
  }),
  component: MeetGreetPage,
});

function MeetGreetPage() {
  const [q, setQ] = useState("");
  const [virtualOnly, setVirtualOnly] = useState(false);

  const list = useMemo(() => {
    const query = q.trim().toLowerCase();
    return meetGreetPackages.filter((p) => {
      const matchQ =
        !query ||
        `${p.name} ${p.celebrityName} ${p.description} ${p.location}`
          .toLowerCase()
          .includes(query);
      const matchV = !virtualOnly || p.isVirtual;
      return matchQ && matchV && p.slotsLeft > 0;
    });
  }, [q, virtualOnly]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Experiences
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Meet &amp; Greet</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Packages are only offered for dates with open slots. Purchase does not guarantee access
            until management confirms availability and payment is verified.
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative block w-full sm:max-w-md">
            <span className="sr-only">Search packages</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by celebrity or package"
              className="h-11 rounded-full pl-10"
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="size-4 rounded border-border"
              checked={virtualOnly}
              onChange={(e) => setVirtualOnly(e.target.checked)}
            />
            Virtual only
          </label>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((pkg) => (
            <article
              key={pkg.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <img src={pkg.image} alt="" className="size-full object-cover" />
                <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                  {pkg.isVirtual ? (
                    <Badge className="bg-black/60 text-white hover:bg-black/60">
                      <Video className="mr-1 size-3" />
                      Virtual
                    </Badge>
                  ) : (
                    <Badge className="bg-black/60 text-white hover:bg-black/60">In person</Badge>
                  )}
                </div>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <p className="text-xs font-medium text-muted-foreground">{pkg.celebrityName}</p>
                <h2 className="mt-1 text-lg font-semibold">{pkg.name}</h2>
                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{pkg.description}</p>
                <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5" />
                    {pkg.isVirtual ? "Online" : pkg.location.split("—")[0].trim()}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="size-3.5" />
                    {pkg.slotsLeft} slots left
                  </span>
                </div>
                <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                  <p className="font-semibold">
                    {pkg.currency} {pkg.price.toLocaleString()}
                  </p>
                  <Button asChild size="sm" className="rounded-full">
                    <Link to="/meet-greet/$id" params={{ id: pkg.id }}>
                      View package
                    </Link>
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {list.length === 0 && (
          <div className="mt-10 rounded-2xl border border-dashed border-border px-6 py-16 text-center">
            <p className="font-medium">No packages match</p>
            <p className="mt-1 text-sm text-muted-foreground">Try clearing filters.</p>
          </div>
        )}
      </main>
    </div>
  );
}
