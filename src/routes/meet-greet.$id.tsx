import { useMemo, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check, MapPin, Star, Users, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { getPackage } from "@/data/meet-greets";
import { createMeetGreetOrder } from "@/lib/meet-greet-orders";

export const Route = createFileRoute("/meet-greet/$id")({
  head: ({ params }) => {
    const pkg = getPackage(params.id);
    return {
      meta: [
        {
          title: pkg ? `${pkg.name} · CelebConnect` : "Meet & Greet · CelebConnect",
        },
        {
          name: "description",
          content: pkg?.description || "Meet and greet package details.",
        },
      ],
    };
  },
  component: PackageDetailPage,
});

function PackageDetailPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const pkg = useMemo(() => getPackage(id), [id]);

  const [date, setDate] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!pkg) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-xl font-semibold">Package not found</h1>
        <Button asChild className="mt-6 rounded-full">
          <Link to="/meet-greet">Back to Meet &amp; Greet</Link>
        </Button>
      </div>
    );
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!date || !name.trim() || !email.includes("@")) {
      setError("Choose a date and enter your name and email.");
      return;
    }
    if (pkg.slotsLeft <= 0) {
      setError("No slots left for this package.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const order = createMeetGreetOrder({
        packageId: pkg.id,
        packageName: pkg.name,
        celebrityId: pkg.celebrityId,
        celebrityName: pkg.celebrityName,
        selectedDate: date,
        price: pkg.price,
        currency: pkg.currency,
        isVirtual: pkg.isVirtual,
        location: pkg.location,
        contactName: name.trim(),
        contactEmail: email.trim(),
      });
      void navigate({ to: "/meet-greet/orders/$id", params: { id: order.id } });
    } catch {
      setError("Could not place order. Try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex h-14 max-w-[1100px] items-center justify-between px-4 sm:px-6">
          <Link
            to="/meet-greet"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Meet &amp; Greet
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
          <div className="overflow-hidden rounded-2xl border border-border">
            <img src={pkg.image} alt="" className="aspect-[16/10] w-full object-cover" />
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {pkg.isVirtual ? (
              <Badge variant="secondary">
                <Video className="mr-1 size-3" />
                Virtual
              </Badge>
            ) : (
              <Badge variant="secondary">In person</Badge>
            )}
            <Badge variant="outline">{pkg.slotsLeft} of {pkg.slotsTotal} slots left</Badge>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">{pkg.celebrityName}</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">{pkg.name}</h1>
          <p className="mt-4 leading-relaxed text-muted-foreground">{pkg.description}</p>

          <h2 className="mt-8 text-lg font-semibold">What’s included</h2>
          <ul className="mt-3 space-y-2">
            {pkg.benefits.map((b) => (
              <li key={b} className="flex items-start gap-2 text-sm">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                {b}
              </li>
            ))}
          </ul>

          <div className="mt-6 space-y-2 text-sm text-muted-foreground">
            <p className="inline-flex items-center gap-2">
              <MapPin className="size-4" />
              {pkg.location}
            </p>
            <p className="inline-flex items-center gap-2">
              <Users className="size-4" />
              Limited capacity — confirmation after payment verification
            </p>
          </div>
        </div>

        <div className="h-fit rounded-2xl border border-border bg-card p-5 sm:p-6">
          <p className="text-sm text-muted-foreground">Price</p>
          <p className="mt-1 text-3xl font-semibold tracking-tight">
            {pkg.currency} {pkg.price.toLocaleString()}
          </p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <label className="block text-sm font-medium">
              Available date
              <select
                className="mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
              >
                <option value="">Select a date</option>
                {pkg.availableDates.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium">
              Full name
              <Input
                className="mt-1.5 h-11"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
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

            <p className="rounded-xl bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
              Requesting this package does not promise access until the team confirms the date and
              payment is verified server-side.
            </p>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <Button
              type="submit"
              className="h-11 w-full rounded-full font-semibold"
              disabled={submitting || pkg.slotsLeft <= 0}
            >
              {pkg.slotsLeft <= 0
                ? "Sold out"
                : submitting
                  ? "Submitting…"
                  : "Request this experience"}
            </Button>
          </form>

          <Button asChild variant="outline" className="mt-3 h-11 w-full rounded-full">
            <Link
              to="/messages"
              search={{ celebrity: pkg.celebrityName, celebrityId: pkg.celebrityId }}
            >
              Message management team
            </Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
