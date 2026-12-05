import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BOOKING_STATUS_LABEL, getBooking } from "@/lib/bookings";

export const Route = createFileRoute("/bookings/$id")({
  head: () => ({
    meta: [
      { title: "Booking details · CelebConnect" },
      { name: "description", content: "View your celebrity booking request status and reference." },
    ],
  }),
  component: BookingDetailPage,
});

function BookingDetailPage() {
  const { id } = Route.useParams();
  const booking = useMemo(() => getBooking(id), [id]);

  if (!booking) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-xl font-semibold">Booking not found</h1>
        <Button asChild className="mt-6 rounded-full">
          <Link to="/dashboard">Go to dashboard</Link>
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
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{BOOKING_STATUS_LABEL[booking.status]}</Badge>
          <span className="text-xs text-muted-foreground">Submitted {new Date(booking.createdAt).toLocaleString()}</span>
        </div>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
          Booking confirmed as received
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Keep your reference number for support and payment follow-up.
        </p>

        <div className="mt-6 rounded-2xl border border-border bg-card p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Reference
          </p>
          <p className="mt-1 font-mono text-xl font-semibold tracking-wide">{booking.reference}</p>

          <dl className="mt-6 space-y-3 text-sm">
            <Row label="Celebrity" value={booking.celebrityName} />
            <Row label="Type" value={booking.category} />
            <Row label="Date" value={booking.eventDate} />
            <Row label="Location" value={booking.eventLocation} />
            <Row label="Event" value={booking.eventType} />
            <Row label="Duration" value={`${booking.durationHours} hour(s)`} />
            <Row
              label="Budget"
              value={`${booking.currency} ${booking.budget.toLocaleString()}`}
            />
            {booking.specialRequirements && (
              <Row label="Requirements" value={booking.specialRequirements} />
            )}
            <Row
              label="Contact"
              value={`${booking.contactName} · ${booking.contactEmail} · ${booking.contactPhone}`}
            />
          </dl>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <Button asChild className="rounded-full">
            <Link to="/dashboard">View in dashboard</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full">
            <Link
              to="/messages"
              search={{
                celebrity: booking.celebrityName,
                celebrityId: booking.celebrityId,
              }}
            >
              Message management team
            </Link>
          </Button>
        </div>

        <ol className="mt-10 space-y-3 text-sm text-muted-foreground">
          <li>
            <span className="font-medium text-foreground">1. Pending</span> — request received
          </li>
          <li>
            <span className="font-medium text-foreground">2. Under Review</span> — team assesses
            availability
          </li>
          <li>
            <span className="font-medium text-foreground">3. Approved / Awaiting Payment</span>
          </li>
          <li>
            <span className="font-medium text-foreground">4. Paid → Confirmed → Completed</span>
          </li>
        </ol>
      </main>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-border/60 pb-2 sm:flex-row sm:justify-between sm:gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium sm:text-right">{value}</dd>
    </div>
  );
}
