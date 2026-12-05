import { useMemo, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { getFanCardPackage } from "@/data/fan-cards";
import { createMembership } from "@/lib/fan-card-memberships";

export const Route = createFileRoute("/fan-cards/$id")({
  head: ({ params }) => {
    const pkg = getFanCardPackage(params.id);
    return {
      meta: [
        { title: pkg ? `${pkg.name} · CelebConnect` : "Fan Card · CelebConnect" },
        {
          name: "description",
          content: pkg?.description || "Celebrity fan card membership.",
        },
      ],
    };
  },
  component: FanCardDetailPage,
});

function FanCardDetailPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const pkg = useMemo(() => getFanCardPackage(id), [id]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!pkg) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-xl font-semibold">Package not found</h1>
        <Button asChild className="mt-6 rounded-full">
          <Link to="/fan-cards">Back to Fan Cards</Link>
        </Button>
      </div>
    );
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.includes("@")) {
      setError("Enter your name and a valid email.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const membership = createMembership({
        packageId: pkg.id,
        packageName: pkg.name,
        tier: pkg.tier,
        celebrityId: pkg.celebrityId,
        celebrityName: pkg.celebrityName,
        memberName: name,
        memberEmail: email,
        price: pkg.price,
        currency: pkg.currency,
        durationMonths: pkg.durationMonths,
        accent: pkg.accent,
      });
      void navigate({ to: "/fan-cards/membership/$id", params: { id: membership.id } });
    } catch {
      setError("Could not create membership. Try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex h-14 max-w-[1100px] items-center justify-between px-4 sm:px-6">
          <Link
            to="/fan-cards"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Fan Cards
          </Link>
          <Link to="/" className="inline-flex items-center gap-2 font-semibold">
            <span className="flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-amber-300 to-amber-500 text-black">
              <Star className="size-3.5 fill-current" />
            </span>
            CelebConnect
          </Link>
          <span className="w-16" />
        </div>
      </header>

      <main className="mx-auto grid max-w-[1100px] gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <div
            className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${pkg.accent} aspect-[16/10]`}
          >
            <img
              src={pkg.image}
              alt=""
              className="size-full object-cover mix-blend-overlay opacity-70"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 text-white">
              <Badge className="bg-white/20 capitalize text-white hover:bg-white/20">{pkg.tier}</Badge>
              <p className="mt-3 text-2xl font-semibold">{pkg.name}</p>
              <p className="text-sm text-white/80">{pkg.celebrityName}</p>
            </div>
          </div>

          <p className="mt-6 leading-relaxed text-muted-foreground">{pkg.description}</p>

          <h2 className="mt-8 text-lg font-semibold">Benefits</h2>
          <ul className="mt-3 space-y-2">
            {pkg.benefits.map((b) => (
              <li key={b} className="flex items-start gap-2 text-sm">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                {b}
              </li>
            ))}
          </ul>

          <p className="mt-6 rounded-xl border border-border bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
            Fan card benefits are configurable by administrators. Membership does not guarantee
            personal access to the celebrity unless a specific experience is separately authorized
            and confirmed.
          </p>
        </div>

        <div className="h-fit rounded-2xl border border-border bg-card p-5 sm:p-6">
          <p className="text-sm text-muted-foreground">Price</p>
          <p className="mt-1 text-3xl font-semibold tracking-tight">
            {pkg.currency} {pkg.price.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {pkg.durationMonths ? `${pkg.durationMonths}-month membership` : "Ongoing membership"}
          </p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <label className="block text-sm font-medium">
              Member full name
              <Input
                className="mt-1.5 h-11"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name on digital card"
              />
            </label>
            <label className="block text-sm font-medium">
              Email
              <Input
                className="mt-1.5 h-11"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </label>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <Button
              type="submit"
              className="h-11 w-full rounded-full font-semibold"
              disabled={submitting}
            >
              {submitting ? "Creating…" : "Get this fan card"}
            </Button>
          </form>

          <p className="mt-3 text-center text-xs text-muted-foreground">
            Preview issues a digital card immediately. Live payments will require gateway
            verification before activation.
          </p>
        </div>
      </main>
    </div>
  );
}
