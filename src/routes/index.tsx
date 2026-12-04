import { useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Menu,
  Search,
  Star,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CelebrityCard } from "@/components/CelebrityCard";
import {
  getTrendingCelebrities,
  talentProfiles,
  type TalentProfile,
} from "@/data/talent";
import { getSession, getFavourites, toggleFavourite } from "@/lib/auth";

const navLinks = [
  { href: "/", label: "Home", type: "route" as const },
  { href: "/explore", label: "Explore Celebrities", type: "route" as const },
  { href: "/explore", label: "Book a Celebrity", type: "route" as const },
  { href: "/meet-greet", label: "Meet & Greet", type: "route" as const },
  { href: "/fan-cards", label: "Fan Cards", type: "route" as const },
  { href: "#how-it-works", label: "How It Works", type: "hash" as const },
  { href: "/dashboard", label: "Dashboard", type: "route" as const },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CelebConnect — Your Favourite Stars. Closer Than Ever." },
      {
        name: "description",
        content:
          "Book unforgettable celebrity experiences, meet your favourite stars, and unlock exclusive fan privileges.",
      },
      { property: "og:title", content: "CelebConnect — Your Favourite Stars. Closer Than Ever." },
      {
        property: "og:description",
        content:
          "Book unforgettable celebrity experiences, meet your favourite stars, and unlock exclusive fan privileges.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [headerSearch, setHeaderSearch] = useState("");
  const [heroSearch, setHeroSearch] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    const u = getSession();
    return u ? getFavourites(u.id) : [];
  });
  const [exploreQuery, setExploreQuery] = useState("");

  const trending = useMemo(() => getTrendingCelebrities(), []);

  const exploreResults = useMemo(() => {
    const q = (exploreQuery || heroSearch || headerSearch).trim().toLowerCase();
    if (!q) return talentProfiles;
    return talentProfiles.filter((p) =>
      `${p.name} ${p.category} ${p.specialty} ${p.location} ${p.country} ${p.bio}`
        .toLowerCase()
        .includes(q),
    );
  }, [exploreQuery, heroSearch, headerSearch]);

  const navigate = useNavigate();
  const toggleSaved = (profile: TalentProfile) => {
    const user = getSession();
    if (!user) {
      void navigate({ to: "/sign-in" });
      return;
    }
    const next = toggleFavourite(user.id, profile.id);
    setSavedIds(next);
  };

  const runSearch = (value: string) => {
    setExploreQuery(value);
    setHeroSearch(value);
    document.getElementById("explore")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-4 px-4 sm:h-[4.25rem] sm:px-6 lg:px-10">
          <BrandMark />

          <nav className="ml-6 hidden items-center gap-1 xl:flex" aria-label="Primary">
            {navLinks.map((link) =>
              link.type === "route" ? (
                <Link
                  key={link.label}
                  to={link.href}
                  className="rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  className="rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  {link.label}
                </a>
              ),
            )}
          </nav>

          <div className="ml-auto hidden min-w-0 max-w-xs flex-1 md:block lg:max-w-sm">
            <label className="relative block">
              <span className="sr-only">Search celebrities</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={headerSearch}
                onChange={(e) => setHeaderSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") runSearch(headerSearch);
                }}
                placeholder="Search by name, profession, category…"
                className="h-10 rounded-full border-border/80 bg-muted/40 pl-10 pr-3 text-sm"
              />
            </label>
          </div>

          <div className="ml-2 flex shrink-0 items-center gap-2">
            <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
              <Link to="/sign-in">Sign In</Link>
            </Button>
            <Button asChild size="sm" className="hidden rounded-full sm:inline-flex">
              <Link to="/sign-up">Create Account</Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="xl:hidden"
              aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
              onClick={() => setMobileNavOpen((v) => !v)}
            >
              {mobileNavOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </Button>
          </div>
        </div>

        {mobileNavOpen && (
          <div className="border-t border-border/60 bg-background px-4 py-4 xl:hidden">
            <nav className="flex flex-col gap-1" aria-label="Mobile">
              {navLinks.map((link) =>
                link.type === "route" ? (
                  <Link
                    key={link.label}
                    to={link.href}
                    onClick={() => setMobileNavOpen(false)}
                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted"
                  >
                    {link.label}
                  </Link>
                ) : (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileNavOpen(false)}
                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted"
                  >
                    {link.label}
                  </a>
                ),
              )}
            </nav>
            <div className="mt-3 flex gap-2">
              <Button asChild variant="outline" className="flex-1 rounded-full">
                <Link to="/sign-in" onClick={() => setMobileNavOpen(false)}>
                  Sign In
                </Link>
              </Button>
              <Button asChild className="flex-1 rounded-full">
                <Link to="/sign-up" onClick={() => setMobileNavOpen(false)}>
                  Create Account
                </Link>
              </Button>
            </div>
          </div>
        )}
      </header>

      <section className="relative isolate flex min-h-[calc(100svh-4rem)] items-end overflow-hidden bg-black sm:min-h-[calc(100svh-4.25rem)] sm:items-center">
        <picture>
          <source media="(max-width: 767px)" srcSet="/images/marketplace-hero-mobile.jpg" />
          <img
            src="/images/marketplace-hero.jpg"
            alt=""
            className="hero-kenburns absolute inset-0 -z-30 size-full object-cover object-[70%_center] md:object-center"
          />
        </picture>

        {/* readability + depth, all dark: no white fade */}
        <div className="absolute inset-0 -z-20 bg-gradient-to-t from-black via-black/55 to-black/10 md:bg-gradient-to-r md:from-black/90 md:via-black/55 md:to-transparent" />
        <div className="hero-aurora absolute inset-0 -z-20" aria-hidden />

        {/* camera-flash sparkles */}
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden>
          {[
            "left-[8%] top-[22%] [animation-delay:0s]",
            "left-[30%] top-[14%] [animation-delay:1.1s]",
            "left-[62%] top-[18%] [animation-delay:2.2s]",
            "left-[84%] top-[34%] [animation-delay:0.6s]",
            "left-[48%] top-[56%] [animation-delay:1.7s]",
            "left-[92%] top-[12%] [animation-delay:2.8s]",
          ].map((pos) => (
            <span key={pos} className={`hero-spark absolute ${pos}`} />
          ))}
        </div>

        <div className="relative mx-auto w-full max-w-[1440px] px-4 pb-28 pt-24 sm:px-6 sm:py-20 lg:px-10 lg:py-24">
          <div className="max-w-3xl">
            <h1 className="hero-rise text-4xl font-semibold leading-[1.1] tracking-tight text-white [animation-delay:0.05s] sm:text-5xl md:text-6xl">
              Your Favourite Stars.
              <span className="hero-shimmer mt-1 block">Closer Than Ever.</span>
            </h1>

            <p className="hero-rise mt-5 max-w-xl text-base leading-relaxed text-white/80 [animation-delay:0.2s] sm:text-lg">
              Book unforgettable celebrity experiences, meet your favourite stars, and unlock
              exclusive fan privileges.
            </p>

            <div className="hero-rise mt-8 flex flex-wrap gap-3 [animation-delay:0.35s]">
              <Button
                asChild
                size="lg"
                className="h-12 rounded-full bg-amber-400 px-7 text-base font-semibold text-black hover:bg-amber-300"
              >
                <Link to="/explore">
                  Book a Celebrity
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 rounded-full border-white/30 bg-white/5 px-7 text-base text-white backdrop-blur-sm hover:bg-white/15 hover:text-white"
              >
                <Link to="/meet-greet">Meet & Greet</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Search sits on the seam between hero and content */}
      <div className="relative z-10 mx-auto -mt-8 max-w-[1440px] px-4 sm:-mt-10 sm:px-6 lg:px-10">
        <form
          className="hero-rise mx-auto max-w-3xl [animation-delay:0.5s]"
          onSubmit={(e) => {
            e.preventDefault();
            runSearch(heroSearch);
          }}
        >
          <label className="relative block">
            <span className="sr-only">Search celebrities</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={heroSearch}
              onChange={(e) => setHeroSearch(e.target.value)}
              placeholder="Search by name, profession, category or location"
              className="h-14 rounded-2xl border-border bg-card pl-12 pr-28 text-base shadow-xl shadow-black/20 focus-visible:ring-amber-400/60"
            />
            <Button
              type="submit"
              size="sm"
              className="absolute right-2 top-1/2 h-10 -translate-y-1/2 rounded-xl bg-amber-400 px-4 font-semibold text-black hover:bg-amber-300"
            >
              Search
            </Button>
          </label>
        </form>
      </div>

      <section id="book" className="border-b border-border/60 bg-background pb-14 pt-16 sm:pb-16 sm:pt-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-600 dark:text-amber-400">
                Trending now
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                Stars everyone is booking
              </h2>
              <p className="mt-2 max-w-lg text-sm text-muted-foreground">
                Curated by our team. Order and placement are controlled by administrators.
              </p>
            </div>
            <Button asChild variant="outline" className="rounded-full">
              <Link to="/explore">
                View all celebrities
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>

          <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-2 snap-x snap-mandatory sm:mx-0 sm:px-0">
            {trending.map((person) => (
              <CelebrityCard
                key={person.id}
                profile={person}
                saved={savedIds.includes(person.id)}
                onSave={() => toggleSaved(person)}
                className="w-[min(100%,280px)] shrink-0 snap-start sm:w-[300px]"
              />
            ))}
          </div>
        </div>
      </section>

      <section id="explore" className="scroll-mt-24 py-14 sm:py-16">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                Explore celebrities
              </p>
              <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">Find your next experience</h2>
            </div>
            <Button asChild variant="outline" className="rounded-full">
              <Link to="/explore">Open full directory</Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {exploreResults.slice(0, 8).map((person) => (
              <CelebrityCard
                key={person.id}
                profile={person}
                saved={savedIds.includes(person.id)}
                onSave={() => toggleSaved(person)}
              />
            ))}
          </div>
        </div>
      </section>

      <section id="meet-greet" className="scroll-mt-24 border-t border-border/60 py-16">
        <div className="mx-auto grid max-w-[1440px] items-center gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:px-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              Meet & Greet
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              Exclusive face-to-face moments
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
              VIP packages, private dinners, photo sessions, and virtual meet-and-greets with
              confirmed slot availability. Access is only confirmed after payment verification.
            </p>
            <Button asChild className="mt-6 rounded-full">
              <Link to="/meet-greet">
                Browse Meet & Greet
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>· Standard & VIP in-person packages</li>
              <li>· Virtual live sessions</li>
              <li>· Photo sessions & private dinners</li>
              <li>· Limited slots — real-time availability</li>
            </ul>
          </div>
        </div>
      </section>

      <section id="fan-cards" className="scroll-mt-24 border-t border-border/60 bg-muted/30 py-16">
        <div className="mx-auto grid max-w-[1440px] items-center gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:px-10">
          <div className="order-2 rounded-2xl border border-border bg-card p-6 shadow-sm lg:order-1">
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>· Bronze, Silver, Gold & Platinum tiers</li>
              <li>· Digital membership ID & verification code</li>
              <li>· Exclusive updates and member privileges</li>
              <li>· Benefits set by administrators — not a guarantee of personal access</li>
            </ul>
          </div>
          <div className="order-1 lg:order-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Fan Cards</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              Memberships that unlock more
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
              Digital fan cards for your favourite stars. Choose a tier, get a membership ID, and
              manage everything from your dashboard.
            </p>
            <Button asChild className="mt-6 rounded-full">
              <Link to="/fan-cards">
                Explore Fan Cards
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-24 border-t border-border/60 py-16">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <h2 className="text-center text-3xl font-semibold">How it works</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Discover",
                body: "Browse verified celebrities by category, country, and experience type.",
              },
              {
                step: "02",
                title: "Book or join",
                body: "Request bookings, meet-and-greets, or membership packages that fit your moment.",
              },
              {
                step: "03",
                title: "Experience",
                body: "Get confirmations, manage everything from your dashboard, and enjoy the moment.",
              },
            ].map((item) => (
              <article
                key={item.step}
                className="rounded-2xl border border-border bg-card p-6 shadow-sm"
              >
                <span className="text-2xl font-semibold text-amber-600 dark:text-amber-400">
                  {item.step}
                </span>
                <h3 className="mt-3 text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-border bg-card py-10">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
          <BrandMark />
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} CelebConnect · Premium celebrity experiences marketplace
          </p>
        </div>
      </footer>
    </div>
  );
}

function BrandMark() {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-amber-500 text-black shadow-sm">
        <Star className="size-4 fill-current" />
      </span>
      <span className="text-xl font-semibold tracking-tight sm:text-2xl">CelebConnect</span>
    </Link>
  );
}
