import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getMeetGreetOrder, MG_STATUS_LABEL } from "@/lib/meet-greet-orders";

export const Route = createFileRoute("/meet-greet/orders/$id")({
  head: () => ({
    meta: [
      { title: "Meet & Greet order · CelebConnect" },
      { name: "description", content: "Your meet-and-greet order reference and status." },
    ],
  }),
  component: OrderPage,
});

function OrderPage() {
  const { id } = Route.useParams();
  const order = useMemo(() => getMeetGreetOrder(id), [id]);

  if (!order) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-xl font-semibold">Order not found</h1>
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
        <Badge variant="secondary">{MG_STATUS_LABEL[order.status]}</Badge>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">Request received</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your meet-and-greet request is logged. Final access depends on confirmed availability and
          verified payment.
        </p>

        <div className="mt-6 rounded-2xl border border-border bg-card p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Reference
          </p>
          <p className="mt-1 font-mono text-xl font-semibold">{order.reference}</p>

          <dl className="mt-6 space-y-3 text-sm">
            <Row label="Package" value={order.packageName} />
            <Row label="Celebrity" value={order.celebrityName} />
            <Row label="Date" value={order.selectedDate} />
            <Row label="Format" value={order.isVirtual ? "Virtual" : "In person"} />
            <Row label="Location" value={order.location} />
            <Row label="Amount" value={`${order.currency} ${order.price.toLocaleString()}`} />
            <Row label="Contact" value={`${order.contactName} · ${order.contactEmail}`} />
          </dl>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <Button asChild className="rounded-full">
            <Link to="/dashboard">View in dashboard</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full">
            <Link to="/meet-greet">Browse more experiences</Link>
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
