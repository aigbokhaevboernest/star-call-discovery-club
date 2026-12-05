import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  CalendarDays,
  CreditCard,
  Heart,
  LayoutDashboard,
  MessageCircle,
  Settings,
  Sparkles,
  Star,
  Wallet,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getSession, getFavourites, type AuthUser } from "@/lib/auth";
import { talentProfiles } from "@/data/talent";
import {
  BOOKING_STATUS_LABEL,
  bookingStats,
  listBookings,
  type Booking,
} from "@/lib/bookings";
import {
  listMeetGreetOrders,
  MG_STATUS_LABEL,
  type MeetGreetOrder,
} from "@/lib/meet-greet-orders";
import {
  listMemberships,
  MEMBERSHIP_STATUS_LABEL,
  type FanCardMembership,
} from "@/lib/fan-card-memberships";
import {
  getWallet,
  listTransactions,
  TXN_STATUS_LABEL,
  TXN_TYPE_LABEL,
  type WalletTransaction,
} from "@/lib/wallet";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard · CelebConnect" },
      {
        name: "description",
        content: "Manage bookings, fan cards, wallet, favourites, and messages.",
      },
    ],
  }),
  component: DashboardPage,
});

const nav = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "bookings", label: "My Bookings", icon: CalendarDays },
  { id: "meet-greets", label: "Meet & Greets", icon: Star },
  { id: "fan-cards", label: "Fan Cards", icon: Sparkles },
  { id: "favourites", label: "Favourites", icon: Heart },
  { id: "wallet", label: "Wallet", icon: Wallet, to: "/wallet" as const },
  { id: "transactions", label: "Transactions", icon: CreditCard },
  { id: "messages", label: "Messages", icon: MessageCircle, to: "/messages" as const },
  { id: "settings", label: "Profile Settings", icon: Settings },
];

function DashboardPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const session = getSession();
    if (!session) {
      void navigate({ to: "/sign-in" });
      return;
    }
    setUser(session);
    setReady(true);
    const onFocus = () => setTick((t) => t + 1);
    const onAuth = () => {
      const s = getSession();
      if (!s) void navigate({ to: "/sign-in" });
      else setUser(s);
    };
    window.addEventListener("focus", onFocus);
    window.addEventListener("celebconnect-auth", onAuth);
    return () => {
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("celebconnect-auth", onAuth);
    };
  }, [navigate]);

  const bookings = useMemo(() => {
    void tick;
    return listBookings();
  }, [tick]);

  const mgOrders = useMemo(() => {
    void tick;
    return listMeetGreetOrders();
  }, [tick]);

  const memberships = useMemo(() => {
    void tick;
    return listMemberships();
  }, [tick]);

  const wallet = useMemo(() => {
    void tick;
    return getWallet();
  }, [tick]);

  const txns = useMemo(() => {
    void tick;
    return listTransactions().slice(0, 8);
  }, [tick]);

  const stats = useMemo(() => {
    void tick;
    return bookingStats();
  }, [tick]);

  if (!ready || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        Checking session…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      <main className="mx-auto grid max-w-[1440px] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[220px_1fr] lg:px-10 lg:py-8">
        <aside className="h-fit rounded-2xl border border-border bg-card p-3">
          <p className="px-2 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Your space
          </p>
          <nav className="space-y-0.5" aria-label="Dashboard">
            {nav.map((item) => {
              const Icon = item.icon;
              if ("to" in item && item.to) {
                return (
                  <Link
                    key={item.id}
                    to={item.to}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
                  >
                    <Icon className="size-4" />
                    {item.label}
                  </Link>
                );
              }
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
                >
                  <Icon className="size-4" />
                  {item.label}
                </a>
              );
            })}
          </nav>
        </aside>

        <div className="space-y-8">
          <section id="overview">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Welcome back, {user.name.split(" ")[0]}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">{user.email}</p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  label: "Wallet balance",
                  value: `${wallet.currency} ${wallet.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
                },
                { label: "Bookings", value: String(stats.total) },
                { label: "Meet & greets", value: String(mgOrders.length) },
                { label: "Fan cards", value: String(memberships.length) },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-border bg-card p-4 shadow-sm"
                >
                  <p className="text-xs font-medium text-muted-foreground">{stat.label}</p>
                  <p className="mt-2 text-2xl font-semibold tracking-tight">{stat.value}</p>
                </div>
              ))}
            </div>
          </section>

          <section id="bookings" className="scroll-mt-24">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">My Bookings</h2>
              <Button asChild size="sm" className="rounded-full">
                <Link to="/explore">Book a celebrity</Link>
              </Button>
            </div>
            {bookings.length === 0 ? (
              <Empty
                title="No bookings yet"
                detail="When you submit a booking request, it will appear here with status and reference."
              />
            ) : (
              <ul className="space-y-3">
                {bookings.map((b) => (
                  <BookingRow key={b.id} booking={b} />
                ))}
              </ul>
            )}
          </section>

          <section id="meet-greets" className="scroll-mt-24">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">My Meet & Greets</h2>
              <Button asChild size="sm" className="rounded-full">
                <Link to="/meet-greet">Browse experiences</Link>
              </Button>
            </div>
            {mgOrders.length === 0 ? (
              <Empty
                title="No meet & greets"
                detail="Purchased experiences will show dates, slots, and confirmation details here."
              />
            ) : (
              <ul className="space-y-3">
                {mgOrders.map((o) => (
                  <MgRow key={o.id} order={o} />
                ))}
              </ul>
            )}
          </section>

          <section id="fan-cards" className="scroll-mt-24">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">My Fan Cards</h2>
              <Button asChild size="sm" className="rounded-full">
                <Link to="/fan-cards">Get a fan card</Link>
              </Button>
            </div>
            {memberships.length === 0 ? (
              <Empty
                title="No fan cards"
                detail="Digital membership cards and membership IDs will live here after purchase."
              />
            ) : (
              <ul className="space-y-3">
                {memberships.map((m) => (
                  <FanCardRow key={m.id} membership={m} />
                ))}
              </ul>
            )}
          </section>

          <section id="favourites" className="scroll-mt-24">
            <h2 className="mb-4 text-lg font-semibold">Favourite Celebrities</h2>
            {(() => {
              const favIds = user ? getFavourites(user.id) : [];
              const favs = talentProfiles.filter((p) => favIds.includes(p.id));
              if (!favs.length) {
                return (
                  <Empty
                    title="No favourites saved"
                    detail="Tap the heart on any celebrity card to build your shortlist."
                    action={
                      <Button asChild size="sm" className="rounded-full">
                        <Link to="/explore">Explore celebrities</Link>
                      </Button>
                    }
                  />
                );
              }
              return (
                <ul className="grid gap-3 sm:grid-cols-2">
                  {favs.map((p) => (
                    <li key={p.id} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
                      <img src={p.image} alt="" className="size-12 rounded-lg object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{p.name}</p>
                        <p className="text-xs text-muted-foreground">{p.category}</p>
                      </div>
                      <Button asChild size="sm" variant="outline" className="rounded-full">
                        <Link to="/celebrities/$id" params={{ id: p.id }}>View</Link>
                      </Button>
                    </li>
                  ))}
                </ul>
              );
            })()}
          </section>

          <section id="wallet" className="scroll-mt-24">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">Wallet</h2>
              <Button asChild size="sm" className="rounded-full">
                <Link to="/wallet">Open wallet</Link>
              </Button>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5">
              <p className="text-sm text-muted-foreground">Current balance</p>
              <p className="mt-1 text-3xl font-semibold tracking-tight">
                {wallet.currency}{" "}
                {wallet.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </p>
              <p className="mt-3 text-xs text-muted-foreground">
                Visible only when signed in. Balance changes only after verified payment.
              </p>
            </div>
          </section>

          <section id="transactions" className="scroll-mt-24">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">Transactions</h2>
              <Button asChild size="sm" variant="outline" className="rounded-full">
                <Link to="/wallet">View all</Link>
              </Button>
            </div>
            {txns.length === 0 ? (
              <Empty
                title="No transactions"
                detail="Deposits, booking payments, refunds, and fan-card purchases will list here."
              />
            ) : (
              <ul className="space-y-2">
                {txns.map((t) => (
                  <TxnMini key={t.id} txn={t} />
                ))}
              </ul>
            )}
          </section>

          <section id="settings" className="scroll-mt-24">
            <h2 className="mb-4 text-lg font-semibold">Profile Settings</h2>
            <div className="max-w-lg space-y-3 rounded-2xl border border-border bg-card p-5">
              <p className="text-sm">
                <span className="text-muted-foreground">Name:</span> {user.name}
              </p>
              <p className="text-sm">
                <span className="text-muted-foreground">Email:</span> {user.email}
              </p>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

function BookingRow({ booking }: { booking: Booking }) {
  return (
    <li className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-semibold">{booking.celebrityName}</p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {booking.category} · {booking.eventDate}
          </p>
          <p className="mt-1 font-mono text-xs text-muted-foreground">{booking.reference}</p>
        </div>
        <Badge variant="secondary">{BOOKING_STATUS_LABEL[booking.status]}</Badge>
      </div>
      <div className="mt-3">
        <Button asChild size="sm" variant="outline" className="rounded-full">
          <Link to="/bookings/$id" params={{ id: booking.id }}>
            View details
          </Link>
        </Button>
      </div>
    </li>
  );
}

function MgRow({ order }: { order: MeetGreetOrder }) {
  return (
    <li className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-semibold">{order.packageName}</p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {order.celebrityName} · {order.selectedDate}
          </p>
          <p className="mt-1 font-mono text-xs text-muted-foreground">{order.reference}</p>
        </div>
        <Badge variant="secondary">{MG_STATUS_LABEL[order.status]}</Badge>
      </div>
      <div className="mt-3">
        <Button asChild size="sm" variant="outline" className="rounded-full">
          <Link to="/meet-greet/orders/$id" params={{ id: order.id }}>
            View details
          </Link>
        </Button>
      </div>
    </li>
  );
}

function FanCardRow({ membership }: { membership: FanCardMembership }) {
  return (
    <li className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-semibold capitalize">
            {membership.tier} · {membership.celebrityName}
          </p>
          <p className="mt-1 font-mono text-xs text-muted-foreground">{membership.membershipId}</p>
        </div>
        <Badge variant="secondary">{MEMBERSHIP_STATUS_LABEL[membership.status]}</Badge>
      </div>
      <div className="mt-3">
        <Button asChild size="sm" variant="outline" className="rounded-full">
          <Link to="/fan-cards/membership/$id" params={{ id: membership.id }}>
            View digital card
          </Link>
        </Button>
      </div>
    </li>
  );
}

function TxnMini({ txn }: { txn: WalletTransaction }) {
  const credit = txn.amount > 0;
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm">
      <div>
        <p className="font-medium">{TXN_TYPE_LABEL[txn.type]}</p>
        <p className="font-mono text-xs text-muted-foreground">{txn.reference}</p>
      </div>
      <div className="text-right">
        <p
          className={
            credit ? "font-semibold text-emerald-600 dark:text-emerald-400" : "font-semibold"
          }
        >
          {credit ? "+" : ""}
          {txn.currency}{" "}
          {Math.abs(txn.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </p>
        <p className="text-xs text-muted-foreground">{TXN_STATUS_LABEL[txn.status]}</p>
      </div>
    </li>
  );
}

function Empty({
  title,
  detail,
  action,
}: {
  title: string;
  detail: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-border px-5 py-10 text-center">
      <p className="font-medium">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">{detail}</p>
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}
