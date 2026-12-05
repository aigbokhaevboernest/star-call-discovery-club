import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { fanCardPackages, TIER_ORDER, type FanCardTier } from "@/data/fan-cards";

export const Route = createFileRoute("/fan-cards")({
  head: () => ({
    meta: [
      { title: "Fan Cards · CelebConnect" },
      {
        name: "description",
        content:
          "Digital celebrity fan cards and memberships. Benefits are configurable and do not guarantee personal access.",
      },
    ],
  }),
  component: FanCardsPage,
});

function FanCardsPage() {
  const [q, setQ] = useState("");
  const [tier, setTier] = useState<FanCardTier | "all">("all");

  const list = useMemo(() => {
    const query = q.trim().toLowerCase();
    return fanCardPackages.filter((p) => {
      const matchQ =
        !query ||
        `${p.name} ${p.celebrityName} ${p.description}`.toLowerCase().includes(query);
      const matchT = tier === "all" || p.tier === tier;
      return matchQ && matchT;
    });
  }, [q, tier]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Membership</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Fan Cards</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Digital memberships from Bronze to Platinum. Benefits are set by administrators and do
            not imply guaranteed personal access unless specifically authorized.
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative block w-full sm:max-w-md">
            <span className="sr-only">Search</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by celebrity or tier"
              className="h-11 rounded-full pl-10"
            />
          </label>
          <div className="flex flex-wrap gap-1.5">
            <Button
              size="sm"
              variant={tier === "all" ? "default" : "outline"}
              className="rounded-full capitalize"
              onClick={() => setTier("all")}
            >
              All
            </Button>
            {TIER_ORDER.map((t) => (
              <Button
                key={t}
                size="sm"
                variant={tier === t ? "default" : "outline"}
                className="rounded-full capitalize"
                onClick={() => setTier(t)}
              >
                {t}
              </Button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((pkg) => (
            <article
              key={pkg.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
            >
              <div className={`relative aspect-[16/10] bg-gradient-to-br ${pkg.accent}`}>
                <img
                  src={pkg.image}
                  alt=""
                  className="size-full object-cover mix-blend-overlay opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <Badge className="bg-white/20 text-white hover:bg-white/20 capitalize">
                    {pkg.tier}
                  </Badge>
                  <p className="mt-2 font-semibold text-white">{pkg.celebrityName}</p>
                </div>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h2 className="text-lg font-semibold">{pkg.name}</h2>
                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{pkg.description}</p>
                <ul className="mt-3 space-y-1 text-xs text-muted-foreground">
                  {pkg.benefits.slice(0, 3).map((b) => (
                    <li key={b}>· {b}</li>
                  ))}
                </ul>
                <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                  <div>
                    <p className="font-semibold">
                      {pkg.currency} {pkg.price.toLocaleString()}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {pkg.durationMonths ? `${pkg.durationMonths} months` : "Ongoing"}
                    </p>
                  </div>
                  <Button asChild size="sm" className="rounded-full">
                    <Link to="/fan-cards/$id" params={{ id: pkg.id }}>
                      View card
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
          </div>
        )}
      </main>
    </div>
  );
}
