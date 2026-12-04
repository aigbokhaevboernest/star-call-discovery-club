import { useEffect, useMemo, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowDownLeft, ArrowUpRight, ShieldAlert } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { getSession } from "@/lib/auth";
import {
  demoCompleteDeposit,
  demoCompleteWithdrawal,
  getWallet,
  listTransactions,
  requestDeposit,
  requestWithdrawal,
  TXN_STATUS_LABEL,
  TXN_TYPE_LABEL,
  type WalletTransaction,
} from "@/lib/wallet";

export const Route = createFileRoute("/wallet")({
  head: () => ({
    meta: [
      { title: "Wallet · CelebConnect" },
      {
        name: "description",
        content: "Wallet balance, deposit and withdrawal requests, and transaction history.",
      },
    ],
  }),
  component: WalletPage,
});

function WalletPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [tick, setTick] = useState(0);
  const [mode, setMode] = useState<"deposit" | "withdraw" | null>(null);
  const [amount, setAmount] = useState("");
  const [destination, setDestination] = useState("");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!getSession()) {
      void navigate({ to: "/sign-in" });
      return;
    }
    setReady(true);
    const onFocus = () => setTick((t) => t + 1);
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [navigate]);

  const wallet = useMemo(() => {
    void tick;
    return getWallet();
  }, [tick]);

  const txns = useMemo(() => {
    void tick;
    return listTransactions();
  }, [tick]);

  const refresh = () => setTick((t) => t + 1);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        Checking session…
      </div>
    );
  }

  const onDeposit = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    const value = Number(amount);
    if (!value || value <= 0) {
      setError("Enter a valid amount greater than zero.");
      return;
    }
    try {
      const txn = requestDeposit(value, note);
      setMessage(
        `Deposit request ${txn.reference} created as Pending. Balance is not credited until payment is confirmed.`,
      );
      setAmount("");
      setNote("");
      setMode(null);
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create request");
    }
  };

  const onWithdraw = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    const value = Number(amount);
    if (!value || value <= 0) {
      setError("Enter a valid amount greater than zero.");
      return;
    }
    try {
      const txn = requestWithdrawal(value, destination);
      setMessage(`Withdrawal request ${txn.reference} submitted.`);
      setAmount("");
      setDestination("");
      setMode(null);
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create request");
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      <div className="mx-auto max-w-[1440px] px-4 pt-4"><Link to="/wallet/add-money" className="inline-flex rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Add Money</Link></div>
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Payments</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Wallet</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Private to your account. Request deposits and withdrawals; balance changes only after
          verified settlement.
        </p>

        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm">
          <ShieldAlert className="mt-0.5 size-4 shrink-0 text-amber-700 dark:text-amber-400" />
          <p className="text-amber-950 dark:text-amber-100">
            <strong>No fake credits.</strong> Submitting a deposit does not increase your balance
            until payment is confirmed.
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-border bg-card p-6 shadow-sm">
          <p className="text-sm text-muted-foreground">Available balance</p>
          <p className="mt-1 text-4xl font-semibold tracking-tight">
            {wallet.currency}{" "}
            {wallet.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button
              className="rounded-full"
              onClick={() => {
                setMode("deposit");
                setError("");
                setMessage("");
              }}
            >
              <ArrowDownLeft className="size-4" />
              Add funds
            </Button>
            <Button
              variant="outline"
              className="rounded-full"
              onClick={() => {
                setMode("withdraw");
                setError("");
                setMessage("");
              }}
            >
              <ArrowUpRight className="size-4" />
              Withdraw
            </Button>
            <Button asChild variant="ghost" className="rounded-full">
              <Link to="/dashboard">Dashboard</Link>
            </Button>
          </div>
        </div>

        {mode === "deposit" && (
          <form
            onSubmit={onDeposit}
            className="mt-6 space-y-4 rounded-2xl border border-border bg-card p-5"
          >
            <h2 className="font-semibold">Request deposit</h2>
            <label className="block text-sm font-medium">
              Amount (USD)
              <Input
                className="mt-1.5 h-11"
                type="number"
                min={1}
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </label>
            <label className="block text-sm font-medium">
              Note (optional)
              <Input className="mt-1.5 h-11" value={note} onChange={(e) => setNote(e.target.value)} />
            </label>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <div className="flex gap-2">
              <Button type="button" variant="outline" className="rounded-full" onClick={() => setMode(null)}>
                Cancel
              </Button>
              <Button type="submit" className="rounded-full">
                Submit deposit request
              </Button>
            </div>
          </form>
        )}

        {mode === "withdraw" && (
          <form
            onSubmit={onWithdraw}
            className="mt-6 space-y-4 rounded-2xl border border-border bg-card p-5"
          >
            <h2 className="font-semibold">Request withdrawal</h2>
            <label className="block text-sm font-medium">
              Amount (USD)
              <Input
                className="mt-1.5 h-11"
                type="number"
                min={1}
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </label>
            <label className="block text-sm font-medium">
              Destination
              <Input
                className="mt-1.5 h-11"
                required
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Bank details"
              />
            </label>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <div className="flex gap-2">
              <Button type="button" variant="outline" className="rounded-full" onClick={() => setMode(null)}>
                Cancel
              </Button>
              <Button type="submit" className="rounded-full">
                Submit withdrawal request
              </Button>
            </div>
          </form>
        )}

        {message && (
          <p className="mt-4 rounded-xl border border-border bg-muted/50 px-4 py-3 text-sm">{message}</p>
        )}

        <section className="mt-10">
          <h2 className="text-lg font-semibold">Transaction history</h2>
          {txns.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed border-border px-5 py-10 text-center text-sm text-muted-foreground">
              No transactions yet.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {txns.map((t) => (
                <TxnRow key={t.id} txn={t} onDemoComplete={refresh} />
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}

function TxnRow({ txn, onDemoComplete }: { txn: WalletTransaction; onDemoComplete: () => void }) {
  const isCredit = txn.amount > 0;
  const canDemoDeposit =
    txn.type === "deposit_request" && txn.status === "pending" && !txn.ledgerApplied;
  const canDemoWithdraw =
    txn.type === "withdrawal_request" && txn.status === "pending" && !txn.ledgerApplied;

  return (
    <li className="rounded-2xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-medium">{TXN_TYPE_LABEL[txn.type]}</p>
          <p className="mt-0.5 text-sm text-muted-foreground">{txn.description}</p>
          <p className="mt-1 font-mono text-xs text-muted-foreground">{txn.reference}</p>
        </div>
        <div className="text-right">
          <p className={`font-semibold ${isCredit ? "text-emerald-600 dark:text-emerald-400" : ""}`}>
            {isCredit ? "+" : ""}
            {txn.currency}{" "}
            {Math.abs(txn.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
          <Badge variant="secondary" className="mt-1">
            {TXN_STATUS_LABEL[txn.status]}
          </Badge>
        </div>
      </div>
      {(canDemoDeposit || canDemoWithdraw) && (
        <div className="mt-3 border-t border-border/60 pt-3">
          <p className="mb-2 text-xs text-muted-foreground">Demo only:</p>
          {canDemoDeposit && (
            <Button
              size="sm"
              variant="outline"
              className="rounded-full"
              onClick={() => {
                demoCompleteDeposit(txn.id);
                onDemoComplete();
              }}
            >
              Simulate payment confirmed
            </Button>
          )}
          {canDemoWithdraw && (
            <Button
              size="sm"
              variant="outline"
              className="rounded-full"
              onClick={() => {
                demoCompleteWithdrawal(txn.id);
                onDemoComplete();
              }}
            >
              Simulate withdrawal approved
            </Button>
          )}
        </div>
      )}
    </li>
  );
}
