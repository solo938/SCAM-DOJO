import { useState } from "react";
import { ShieldCheck, Eye, EyeOff } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function Auth() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"error" | "success">("success");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) {
      setMessageType("error");
      setMessage("Authentication is currently unavailable.");
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      const result =
        mode === "signup"
          ? await supabase.auth.signUp({ email, password })
          : await supabase.auth.signInWithPassword({ email, password });

      if (result.error) throw result.error;

      if (mode === "signup" && !result.data.session) {
        setMessageType("success");
        setMessage("Account created. Check your email to confirm your account, then log in.");
      }
    } catch (error) {
      setMessageType("error");
      setMessage(
        error instanceof Error ? error.message : "Authentication failed.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <form
        onSubmit={submit}
        className="glass w-full max-w-md space-y-6 rounded-3xl border border-white/10 p-6 shadow-2xl sm:p-8"
      >
        <div className="text-center">
          <div className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl border border-emerald-400/20 bg-emerald-500/10">
            <ShieldCheck className="size-8 text-emerald-400" />
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white">
            SCAM DOJO
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Learn. Detect. Defend.
          </p>

          <h2 className="mt-7 text-xl font-semibold text-white">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            {mode === "login"
              ? "Continue your scam-awareness training."
              : "Start building safer digital habits."}
          </p>
        </div>

        <div className="space-y-4">
          <label className="block space-y-2 text-sm font-medium text-slate-200">
            Email address
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-white/10 bg-black/20 px-3 py-3 text-white outline-none placeholder:text-slate-500 focus-visible:border-emerald-400/60 focus-visible:ring-2 focus-visible:ring-emerald-400/20"
              placeholder="you@example.com"
            />
          </label>

          <label className="block space-y-2 text-sm font-medium text-slate-200">
            Password
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-white/10 bg-black/20 px-3 py-3 pr-12 text-white outline-none placeholder:text-slate-500 focus-visible:border-emerald-400/60 focus-visible:ring-2 focus-visible:ring-emerald-400/20"
                placeholder="At least 8 characters"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((value) => !value)}
                className="absolute inset-y-0 right-0 grid w-11 place-items-center text-slate-400 hover:text-white focus-visible:outline-2 focus-visible:outline-emerald-400"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
          </label>
        </div>

        {message && (
          <p
            role="status"
            aria-live="polite"
            className={`rounded-xl border p-3 text-sm ${
              messageType === "error"
                ? "border-red-400/30 bg-red-500/10 text-red-200"
                : "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
            }`}
          >
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="min-h-12 w-full rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white transition-colors hover:bg-emerald-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy
            ? "Please wait…"
            : mode === "login"
              ? "Log in"
              : "Create account"}
        </button>

        <p className="text-center text-sm text-slate-400">
          {mode === "login"
            ? "New to Scam Dojo?"
            : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "signup" : "login");
              setMessage("");
            }}
            className="font-semibold text-emerald-300 underline-offset-4 hover:text-emerald-200 hover:underline focus-visible:outline-2 focus-visible:outline-emerald-400"
          >
            {mode === "login" ? "Sign up" : "Log in"}
          </button>
        </p>
      </form>
    </main>
  );
}
