import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { CelebrityCard } from "@/components/CelebrityCard";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CATEGORIES, filterCelebrities } from "@/data/talent";

export const Route = createFileRoute("/explore")({
  validateSearch: (s: Record<string, unknown>) => ({
    q: typeof s.q === "string" ? s.q : "",
    category: typeof s.category === "string" ? s.category : "All",
  }),
  head: () => ({
    meta: [
      { title: "Explore Celebrities · CelebConnect" },
      {
        name: "description",
        content: "Browse and filter celebrities by profession, country, availability, and price.",
      },
    ],
  }),
  component: ExplorePage,
});

function ExplorePage() {
  const search = Route.useSearch();
  const [query, setQuery] = useState(search.q || "");
  const [category, setCategory] = useState(search.category || "All");
  const [country, setCountry] = useState("All");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sort, setSort] = useState<"popular" | "price-asc" | "price-desc" | "name">("popular");
  const [savedIds, setSavedIds] = useState<string[]>([]);

  const results = useMemo(
    () =>
      filterCelebrities({
        query,
        category,
        country,
        availableOnly,
        sort,
      }),
    [query, category, country, availableOnly, sort],
  );

  const countries = ["All", "United States"];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Directory</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Explore Celebrities
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Filter by profession, country, availability, and popularity. Open a profile to book or
            message the management team.
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[240px_1fr]">
          <aside className="space-y-5 rounded-2xl border border-border bg-card p-4 h-fit">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Profession
              </p>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((c) => (
                  <Button
                    key={c}
                    size="sm"
                    variant={category === c ? "default" : "outline"}
                    className="rounded-full"
                    onClick={() => setCategory(c)}
                  >
                    {c}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Country
              </p>
              <div className="flex flex-wrap gap-1.5">
                {countries.map((c) => (
                  <Button
                    key={c}
                    size="sm"
                    variant={country === c ? "default" : "outline"}
                    className="rounded-full"
                    onClick={() => setCountry(c)}
                  >
                    {c}
                  </Button>
                ))}
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="size-4 rounded border-border"
                checked={availableOnly}
                onChange={(e) => setAvailableOnly(e.target.checked)}
              />
              Booking available now
            </label>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Sort
              </p>
              <select
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                value={sort}
                onChange={(e) => setSort(e.target.value as typeof sort)}
              >
                <option value="popular">Most popular</option>
                <option value="name">Name A–Z</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
              </select>
            </div>

            <Button
              variant="ghost"
              className="w-full rounded-full"
              onClick={() => {
                setQuery("");
                setCategory("All");
                setCountry("All");
                setAvailableOnly(false);
                setSort("popular");
              }}
            >
              Reset filters
            </Button>
          </aside>

          <div>
            <label className="relative mb-5 block max-w-md">
              <span className="sr-only">Search</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, profession, location…"
                className="h-11 rounded-full pl-10"
              />
            </label>

            <p className="mb-4 text-sm text-muted-foreground">
              {results.length} {results.length === 1 ? "celebrity" : "celebrities"}
            </p>

            {results.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {results.map((person) => (
                  <CelebrityCard
                    key={person.id}
                    profile={person}
                    saved={savedIds.includes(person.id)}
                    onSave={() =>
                      setSavedIds((ids) =>
                        ids.includes(person.id)
                          ? ids.filter((id) => id !== person.id)
                          : [...ids, person.id],
                      )
                    }
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-border px-6 py-16 text-center">
                <p className="font-medium">No matches</p>
                <p className="mt-1 text-sm text-muted-foreground">Try clearing some filters.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
