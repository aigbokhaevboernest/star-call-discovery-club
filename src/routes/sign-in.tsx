import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Mail, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requestPasswordReset, signInWithEmail } from "@/lib/auth";

export const Route = createFileRoute("/sign-in")({
  head: () => ({
    meta: [
      { title: "Sign in · CelebConnect" },
      {
        name: "description",
        content: "Sign in with your registered email address.",
      },
    ],
  }),
  component: SignInPage,
});

function SignInPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [showReset, setShowReset] = useState(false);
  const [resetEmail, setResetEmail] = useState("");

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");
    const result = signInWithEmail(email);
    if (!result.ok) {
      if (result.reason === "not_found") {
        setError("No account found for this email.");
      } else {
        setError("Enter a valid email address.");
      }
      return;
    }
    void navigate({ to: "/dashboard" });
  };

  const onReset = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");
    const result = requestPasswordReset(resetEmail || email);
    if (!result.ok) {
      if (result.reason === "not_found") {
        setError("No account found for this email.");
      } else {
        setError("Enter a valid email address.");
      }
      return;
    }
    setInfo("If an account exists, reset instructions were sent to your email.");
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex h-14 max-w-lg items-center justify-between px-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Home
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

      <main className="mx-auto max-w-md px-4 py-12">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex size-11 items-center justify-center rounded-xl bg-muted">
            <Mail className="size-5 text-foreground" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {showReset ? "Reset access" : "Sign in"}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {showReset
              ? "Enter your email and we will send reset instructions if an account exists."
              : "Enter the email you registered with. If the account exists, you will be signed in."}
          </p>

          {!showReset ? (
            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              <label className="block text-sm font-medium">
                Email address
                <Input
                  className="mt-1.5 h-11"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </label>
              {error && <p className="text-sm text-destructive">{error}</p>}
              {info && <p className="text-sm text-muted-foreground">{info}</p>}
              <Button type="submit" className="h-11 w-full rounded-full text-sm font-semibold">
                Sign in
              </Button>
              <button
                type="button"
                onClick={() => {
                  setShowReset(true);
                  setResetEmail(email);
                  setError("");
                  setInfo("");
                }}
                className="w-full text-center text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                Forgot password?
              </button>
            </form>
          ) : (
            <form onSubmit={onReset} className="mt-6 space-y-4">
              <label className="block text-sm font-medium">
                Email address
                <Input
                  className="mt-1.5 h-11"
                  type="email"
                  autoComplete="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </label>
              {error && <p className="text-sm text-destructive">{error}</p>}
              {info && <p className="text-sm text-muted-foreground">{info}</p>}
              <Button type="submit" className="h-11 w-full rounded-full text-sm font-semibold">
                Send reset instructions
              </Button>
              <button
                type="button"
                onClick={() => {
                  setShowReset(false);
                  setError("");
                  setInfo("");
                }}
                className="w-full text-center text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                Back to sign in
              </button>
            </form>
          )}

          {!showReset && (
            <p className="mt-6 text-center text-sm text-muted-foreground">
              New here?{" "}
              <Link
                to="/sign-up"
                className="font-medium text-foreground underline-offset-4 hover:underline"
              >
                Create an account
              </Link>
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
