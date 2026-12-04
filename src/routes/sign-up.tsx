import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Star, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { resendSignUpCode, startSignUp, verifySignUpCode } from "@/lib/auth";

export const Route = createFileRoute("/sign-up")({
  head: () => ({
    meta: [
      { title: "Create account · CelebConnect" },
      {
        name: "description",
        content: "Create your CelebConnect account with name, email, and email verification.",
      },
    ],
  }),
  component: SignUpPage,
});

function SignUpPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<"details" | "code">("details");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  const onDetails = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    const result = startSignUp(name, email);
    setLoading(false);
    if (!result.ok) {
      setError(
        result.reason === "exists"
          ? "This email is already registered. Sign in instead."
          : "Enter a valid name and email.",
      );
      return;
    }
    setInfo("A verification code was sent to your email. Enter it below.");
    setStep("code");
  };

  const onVerify = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    const result = verifySignUpCode(code);
    setLoading(false);
    if (!result.ok) {
      setError(result.reason);
      return;
    }
    void navigate({ to: "/dashboard" });
  };

  const onResend = () => {
    setError("");
    setInfo("");
    const result = resendSignUpCode();
    if (!result.ok) {
      setError(result.reason);
      return;
    }
    setInfo("A new code was sent to your email.");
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
            <UserRound className="size-5 text-foreground" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Create account</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {step === "details"
              ? "Enter your name and email. We will send a one-time verification code to your inbox."
              : "Enter the 6-digit code from your email to finish creating your account."}
          </p>

          {step === "details" ? (
            <form onSubmit={onDetails} className="mt-6 space-y-4">
              <label className="block text-sm font-medium">
                Full name
                <Input
                  className="mt-1.5 h-11"
                  name="name"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                />
              </label>
              <label className="block text-sm font-medium">
                Email address
                <Input
                  className="mt-1.5 h-11"
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </label>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button
                type="submit"
                disabled={loading}
                className="h-11 w-full rounded-full text-sm font-semibold"
              >
                {loading ? "Sending…" : "Continue"}
              </Button>
            </form>
          ) : (
            <form onSubmit={onVerify} className="mt-6 space-y-4">
              <label className="block text-sm font-medium">
                Verification code
                <Input
                  className="mt-1.5 h-11 tracking-[0.3em]"
                  name="code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  required
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="000000"
                />
              </label>
              {error && <p className="text-sm text-destructive">{error}</p>}
              {info && <p className="text-sm text-muted-foreground">{info}</p>}
              <Button
                type="submit"
                disabled={loading || code.length < 6}
                className="h-11 w-full rounded-full text-sm font-semibold"
              >
                {loading ? "Creating account…" : "Create Account"}
              </Button>
              <button
                type="button"
                onClick={onResend}
                className="w-full text-center text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                Resend code
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              to="/sign-in"
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
