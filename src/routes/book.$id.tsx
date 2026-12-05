import { useMemo, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { talentProfiles } from "@/data/talent";
import {
  BOOKING_CATEGORIES,
  createBooking,
  type BookingCategory,
} from "@/lib/bookings";

export const Route = createFileRoute("/book/$id")({
  head: ({ params }) => {
    const person = talentProfiles.find((p) => p.id === params.id);
    return {
      meta: [
        {
          title: person
            ? `Book ${person.name} · CelebConnect`
            : "Book a celebrity · CelebConnect",
        },
        {
          name: "description",
          content: "Submit a celebrity booking request with event details and contact information.",
        },
      ],
    };
  },
  component: BookPage,
});

type Step = 1 | 2 | 3 | 4;

function BookPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const person = useMemo(() => talentProfiles.find((p) => p.id === id), [id]);

  const [step, setStep] = useState<Step>(1);
  const [category, setCategory] = useState<BookingCategory>("Private event");
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [eventType, setEventType] = useState("");
  const [durationHours, setDurationHours] = useState(2);
  const [budget, setBudget] = useState(person?.startingPrice?.toString() || "");
  const [specialRequirements, setSpecialRequirements] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!person) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-xl font-semibold">Celebrity not found</h1>
        <Button asChild className="mt-6 rounded-full">
          <Link to="/explore">Explore celebrities</Link>
        </Button>
      </div>
    );
  }

  const canStep1 = Boolean(category && eventDate && eventLocation.trim() && eventType.trim());
  const canStep2 = durationHours > 0 && Number(budget) > 0;
  const canStep3 =
    contactName.trim().length > 1 &&
    contactEmail.includes("@") &&
    contactPhone.trim().length >= 7;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!canStep1 || !canStep2 || !canStep3) {
      setError("Please complete all required fields.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const booking = createBooking({
        celebrityId: person.id,
        celebrityName: person.name,
        category,
        eventDate,
        eventLocation: eventLocation.trim(),
        eventType: eventType.trim(),
        durationHours,
        budget: Number(budget),
        currency: "USD",
        specialRequirements: specialRequirements.trim(),
        contactName: contactName.trim(),
        contactEmail: contactEmail.trim(),
        contactPhone: contactPhone.trim(),
      });
      void navigate({ to: "/bookings/$id", params: { id: booking.id } });
    } catch {
      setError("Could not save booking. Try again.");
      setSubmitting(false);
    }
  };

  const starting = (person.startingPrice ?? 0).toLocaleString();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-4">
          <Link
            to="/celebrities/$id"
            params={{ id: person.id }}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Profile
          </Link>
          <Link to="/" className="inline-flex items-center gap-2 font-semibold">
            <span className="flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-amber-300 to-amber-500 text-black">
              <Star className="size-3.5 fill-current" />
            </span>
            CelebConnect
          </Link>
          <span className="w-14" />
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-8 sm:py-10">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Booking</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          Book {person.name}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {person.category} · From ${starting} starting
        </p>

        <ol className="mt-8 flex gap-2">
          {([1, 2, 3, 4] as Step[]).map((s) => (
            <li
              key={s}
              className={`h-1.5 flex-1 rounded-full ${
                step >= s ? "bg-primary" : "bg-muted"
              }`}
            />
          ))}
        </ol>
        <p className="mt-2 text-xs text-muted-foreground">
          Step {step} of 4 —{" "}
          {step === 1
            ? "Event details"
            : step === 2
              ? "Duration & budget"
              : step === 3
                ? "Contact"
                : "Review & submit"}
        </p>

        <form onSubmit={onSubmit} className="mt-8 space-y-6">
          {step === 1 && (
            <div className="space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-6">
              <label className="block text-sm font-medium">
                Booking type
                <select
                  className="mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as BookingCategory)}
                  required
                >
                  {BOOKING_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-medium">
                Event date
                <Input
                  className="mt-1.5 h-11"
                  type="date"
                  required
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  min={new Date().toISOString().slice(0, 10)}
                />
              </label>
              <label className="block text-sm font-medium">
                Event location
                <Input
                  className="mt-1.5 h-11"
                  required
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                  placeholder="City, venue, or virtual"
                />
              </label>
              <label className="block text-sm font-medium">
                Event type / description
                <Input
                  className="mt-1.5 h-11"
                  required
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  placeholder="e.g. Private dinner, product launch"
                />
              </label>
              <Button
                type="button"
                className="h-11 w-full rounded-full"
                disabled={!canStep1}
                onClick={() => setStep(2)}
              >
                Continue
                <ArrowRight className="size-4" />
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-6">
              <label className="block text-sm font-medium">
                Duration (hours)
                <Input
                  className="mt-1.5 h-11"
                  type="number"
                  min={1}
                  max={48}
                  required
                  value={durationHours}
                  onChange={(e) => setDurationHours(Number(e.target.value) || 1)}
                />
              </label>
              <label className="block text-sm font-medium">
                Budget (USD)
                <Input
                  className="mt-1.5 h-11"
                  type="number"
                  min={1}
                  required
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="Your budget"
                />
              </label>
              <label className="block text-sm font-medium">
                Special requirements
                <textarea
                  className="mt-1.5 min-h-28 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                  value={specialRequirements}
                  onChange={(e) => setSpecialRequirements(e.target.value)}
                  placeholder="Stage, travel, security, wardrobe, etc."
                />
              </label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 flex-1 rounded-full"
                  onClick={() => setStep(1)}
                >
                  Back
                </Button>
                <Button
                  type="button"
                  className="h-11 flex-1 rounded-full"
                  disabled={!canStep2}
                  onClick={() => setStep(3)}
                >
                  Continue
                  <ArrowRight className="size-4" />
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-6">
              <label className="block text-sm font-medium">
                Full name
                <Input
                  className="mt-1.5 h-11"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Contact name"
                />
              </label>
              <label className="block text-sm font-medium">
                Email
                <Input
                  className="mt-1.5 h-11"
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </label>
              <label className="block text-sm font-medium">
                Phone
                <Input
                  className="mt-1.5 h-11"
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+1 …"
                />
              </label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 flex-1 rounded-full"
                  onClick={() => setStep(2)}
                >
                  Back
                </Button>
                <Button
                  type="button"
                  className="h-11 flex-1 rounded-full"
                  disabled={!canStep3}
                  onClick={() => setStep(4)}
                >
                  Review
                  <ArrowRight className="size-4" />
                </Button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-6">
              <h2 className="text-lg font-semibold">Review your request</h2>
              <dl className="space-y-3 text-sm">
                <Row label="Celebrity" value={person.name} />
                <Row label="Type" value={category} />
                <Row label="Date" value={eventDate} />
                <Row label="Location" value={eventLocation} />
                <Row label="Event" value={eventType} />
                <Row label="Duration" value={`${durationHours} hour(s)`} />
                <Row label="Budget" value={`$${Number(budget).toLocaleString()} USD`} />
                {specialRequirements && (
                  <Row label="Requirements" value={specialRequirements} />
                )}
                <Row label="Contact" value={`${contactName} · ${contactEmail} · ${contactPhone}`} />
              </dl>
              <p className="rounded-xl bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
                Submitting creates a <strong>Pending</strong> request with a unique reference. The
                management team will move it through review, approval, and payment as needed.
              </p>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 flex-1 rounded-full"
                  onClick={() => setStep(3)}
                >
                  Back
                </Button>
                <Button type="submit" className="h-11 flex-1 rounded-full" disabled={submitting}>
                  {submitting ? "Submitting…" : "Submit booking request"}
                  {!submitting && <Check className="size-4" />}
                </Button>
              </div>
            </div>
          )}
        </form>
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
