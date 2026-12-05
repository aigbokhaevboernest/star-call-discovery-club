import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getMembership, MEMBERSHIP_STATUS_LABEL } from "@/lib/fan-card-memberships";

export const Route = createFileRoute("/fan-cards/membership/$id")({
  head: () => ({
    meta: [
      { title: "Your Fan Card · CelebConnect" },
      { name: "description", content: "Digital fan card membership details and verification code." },
    ],
  }),
  component: MembershipPage,
});

function MembershipPage() {
  const { id } = Route.useParams();
  const m = useMemo(() => getMembership(id), [id]);

  if (!m) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-xl font-semibold">Membership not found</h1>
        <Button asChild className="mt-6 rounded-full">
          <Link to="/dashboard">Dashboard</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-4">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Dashboard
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

      <main className="mx-auto max-w-2xl px-4 py-8 sm:py-10">
        <Badge variant="secondary">{MEMBERSHIP_STATUS_LABEL[m.status]}</Badge>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">Your digital fan card</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Save your membership ID and verification code. Present them when benefits require proof of
          membership.
        </p>

        {/* Digital card */}
        <div
          className={`mt-8 overflow-hidden rounded-2xl bg-gradient-to-br ${m.accent} p-6 text-white shadow-lg`}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-white/80">
                CelebConnect
              </p>
              <p className="mt-4 text-sm text-white/80">{m.celebrityName}</p>
              <p className="text-2xl font-semibold capitalize">{m.tier} Fan Card</p>
            </div>
            <Star className="size-8 fill-white/90 text-white/90" />
          </div>
          <div className="mt-10">
            <p className="text-xs uppercase tracking-wide text-white/70">Member</p>
            <p className="text-lg font-semibold">{m.memberName}</p>
          </div>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-wide text-white/70">Membership ID</p>
              <p className="font-mono text-sm font-semibold tracking-wider">{m.membershipId}</p>
            </div>
            <div className="text-right">
              <p className="text-xs uppercase tracking-wide text-white/70">Valid</p>
              <p className="text-sm">
                {m.expiryDate
                  ? `Until ${new Date(m.expiryDate).toLocaleDateString()}`
                  : "Ongoing"}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-border bg-card p-5 text-sm">
          <dl className="space-y-3">
            <Row label="Package" value={m.packageName} />
            <Row label="Email" value={m.memberEmail} />
            <Row label="Purchase date" value={new Date(m.purchaseDate).toLocaleDateString()} />
            <Row label="Verification code" value={m.verificationCode} />
            <Row label="Amount" value={`${m.currency} ${m.price.toLocaleString()}`} />
          </dl>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <Button asChild className="rounded-full">
            <Link to="/dashboard">View in dashboard</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full">
            <Link to="/fan-cards">Browse more cards</Link>
          </Button>
        </div>
      </main>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-border/60 pb-2 sm:flex-row sm:justify-between">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium sm:text-right">{value}</dd>
    </div>
  );
}
