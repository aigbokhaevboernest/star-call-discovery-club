import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Bitcoin, Building2, Copy, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getSession } from "@/lib/auth";
import { requestDeposit } from "@/lib/wallet";

export const Route = createFileRoute("/wallet/add-money")({
  head: () => ({
    meta: [
      { title: "Add Money · CelebConnect" },
      { name: "description", content: "Fund your CelebConnect wallet with crypto or bank transfer." },
    ],
  }),
  component: AddMoneyPage,
});

const CRYPTO = {
  BTC: {
    label: "Bitcoin (BTC)",
    network: "Bitcoin",
    address: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
  },
  ETH: {
    label: "Ethereum (ETH)",
    network: "Ethereum",
    address: "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0",
  },
  USDT: {
    label: "USDT (TRC20)",
    network: "TRON (TRC20)",
    address: "TXYZopYRdj2D9XRtbG411XZZ3kM5VkAeBf",
  },
} as const;

type CryptoKey = keyof typeof CRYPTO;

function AddMoneyPage() {
  const navigate = useNavigate();
  const user = getSession();
  const [method, setMethod] = useState<"crypto" | "bank" | null>(null);
  const [asset, setAsset] = useState<CryptoKey>("BTC");
  const [amount, setAmount] = useState("");
  const [txHash, setTxHash] = useState("");
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="max-w-sm text-center">
          <p className="text-lg font-semibold">Sign in required</p>
          <p className="mt-2 text-sm text-muted-foreground">
            You need an account to fund your wallet.
          </p>
          <Button asChild className="mt-4 rounded-full">
            <Link to="/sign-in">Sign in</Link>
          </Button>
        </div>
      </div>
    );
  }

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(CRYPTO[asset].address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const value = Number(amount);
    if (!value || value <= 0) {
      setError("Enter a valid amount.");
      return;
    }
    try {
      const desc =
        method === "crypto"
          ? `Crypto deposit (${asset} / ${CRYPTO[asset].network})${txHash ? ` · ${txHash}` : ""}`
          : `Bank transfer deposit${note ? ` · ${note}` : ""}`;
      requestDeposit(value, desc);
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit request");
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex h-14 max-w-lg items-center justify-between px-4">
          <Link
            to="/wallet"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Wallet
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

      <main className="mx-auto max-w-md px-4 py-10">
        <h1 className="text-2xl font-semibold tracking-tight">Add Money</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Choose a payment method. Deposits are reviewed before your balance is updated.
        </p>

        {submitted ? (
          <div className="mt-8 rounded-2xl border border-border bg-card p-6 text-center">
            <p className="text-lg font-semibold">Request submitted</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Your deposit is pending review. The balance updates after admin approval.
            </p>
            <div className="mt-6 flex gap-2">
              <Button asChild variant="outline" className="flex-1 rounded-full">
                <Link to="/wallet">Back to wallet</Link>
              </Button>
              <Button asChild className="flex-1 rounded-full">
                <Link to="/dashboard">Dashboard</Link>
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {!method && (
              <div className="grid gap-3">
                <button
                  type="button"
                  onClick={() => setMethod("crypto")}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 text-left transition hover:border-amber-400/50 hover:shadow-sm"
                >
                  <span className="flex size-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600">
                    <Bitcoin className="size-5" />
                  </span>
                  <span>
                    <span className="block font-semibold">Pay with Cryptocurrency</span>
                    <span className="text-sm text-muted-foreground">BTC, ETH, or USDT (TRC20)</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setMethod("bank")}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 text-left transition hover:border-amber-400/50 hover:shadow-sm"
                >
                  <span className="flex size-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
                    <Building2 className="size-5" />
                  </span>
                  <span>
                    <span className="block font-semibold">Pay by Bank Transfer</span>
                    <span className="text-sm text-muted-foreground">
                      Transfer and upload your receipt
                    </span>
                  </span>
                </button>
              </div>
            )}

            {method === "crypto" && (
              <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-border bg-card p-5">
                <button
                  type="button"
                  className="text-sm text-muted-foreground hover:text-foreground"
                  onClick={() => setMethod(null)}
                >
                  ← Change method
                </button>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(CRYPTO) as CryptoKey[]).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setAsset(k)}
                      className={`rounded-full px-3 py-1.5 text-sm font-medium ${
                        asset === k
                          ? "bg-foreground text-background"
                          : "bg-muted text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {k}
                    </button>
                  ))}
                </div>
                <div className="rounded-xl border border-border bg-muted/40 p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {CRYPTO[asset].label} · {CRYPTO[asset].network}
                  </p>
                  <p className="mt-2 break-all font-mono text-sm">{CRYPTO[asset].address}</p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-3 rounded-full"
                    onClick={copyAddress}
                  >
                    <Copy className="mr-1.5 size-3.5" />
                    {copied ? "Copied" : "Copy address"}
                  </Button>
                </div>
                <label className="block text-sm font-medium">
                  Amount (USD)
                  <Input
                    className="mt-1.5 h-11"
                    type="number"
                    min="1"
                    step="0.01"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="100.00"
                  />
                </label>
                <label className="block text-sm font-medium">
                  Transaction hash (optional)
                  <Input
                    className="mt-1.5 h-11"
                    value={txHash}
                    onChange={(e) => setTxHash(e.target.value)}
                    placeholder="Paste tx hash if available"
                  />
                </label>
                {error && <p className="text-sm text-destructive">{error}</p>}
                <Button type="submit" className="h-11 w-full rounded-full font-semibold">
                  Submit deposit request
                </Button>
                <p className="text-xs text-muted-foreground">
                  Funds are credited only after verification. Submitting a hash does not auto-credit
                  your balance.
                </p>
              </form>
            )}

            {method === "bank" && (
              <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-border bg-card p-5">
                <button
                  type="button"
                  className="text-sm text-muted-foreground hover:text-foreground"
                  onClick={() => setMethod(null)}
                >
                  ← Change method
                </button>
                <div className="rounded-xl border border-border bg-muted/40 p-4 text-sm">
                  <p className="font-medium">Bank transfer instructions</p>
                  <p className="mt-2 text-muted-foreground">
                    Contact support at{" "}
                    <a href="mailto:support@celebconnect.app" className="underline">
                      support@celebconnect.app
                    </a>{" "}
                    for bank details, then submit your deposit request with the amount and any
                    reference notes.
                  </p>
                </div>
                <label className="block text-sm font-medium">
                  Amount (USD)
                  <Input
                    className="mt-1.5 h-11"
                    type="number"
                    min="1"
                    step="0.01"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="100.00"
                  />
                </label>
                <label className="block text-sm font-medium">
                  Notes / reference
                  <Input
                    className="mt-1.5 h-11"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Bank reference or receipt ID"
                  />
                </label>
                {error && <p className="text-sm text-destructive">{error}</p>}
                <Button type="submit" className="h-11 w-full rounded-full font-semibold">
                  Submit deposit request
                </Button>
                <p className="text-xs text-muted-foreground">
                  Upload or email your payment receipt to support. Balance updates after approval.
                </p>
              </form>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
