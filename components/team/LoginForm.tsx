"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";

const field =
  "min-h-[48px] w-full rounded-md border border-cream/15 bg-cream/[0.04] px-4 text-[15px] text-cream placeholder:text-cream/30 transition-colors focus:border-gold focus:bg-cream/[0.06] focus:outline-none focus:ring-1 focus:ring-gold";

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [setup, setSetup] = useState<{ name: string } | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/team/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, ...(setup ? { confirm } : {}) }),
      });
      const data = await res.json();
      if (data.setup && !setup) {
        setSetup({ name: data.name });
        setConfirm("");
      } else if (res.ok && data.ok) {
        router.replace(next);
        router.refresh();
        return;
      } else {
        setError(data.error ?? "Something went wrong.");
      }
    } catch {
      setError("Couldn't reach the server. Check your connection.");
    }
    setBusy(false);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      {setup ? (
        <div className="rounded-md border border-gold/30 bg-gold/10 px-4 py-3 text-sm leading-relaxed text-cream/85">
          Welcome, {setup.name}. This is your first sign-in — choose your password. It&rsquo;s set
          once and you&rsquo;ll use it every time from now on.
        </div>
      ) : null}

      <label className="flex flex-col gap-2">
        <span className="text-[11px] uppercase font-tracking-wide text-cream/50">Email</span>
        <input
          type="email"
          autoComplete="email"
          required
          value={email}
          disabled={Boolean(setup)}
          onChange={(e) => setEmail(e.target.value)}
          className={clsx(field, setup && "opacity-60")}
          placeholder="you@mavorracreative.com"
        />
      </label>

      <label className="flex flex-col gap-2">
        <span className="flex items-center justify-between text-[11px] uppercase font-tracking-wide text-cream/50">
          {setup ? "Choose a password" : "Password"}
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            className="normal-case tracking-normal text-cream/50 transition-colors hover:text-gold"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </span>
        <input
          type={showPassword ? "text" : "password"}
          autoComplete={setup ? "new-password" : "current-password"}
          required
          minLength={setup ? 10 : undefined}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={field}
          placeholder={setup ? "At least 10 characters" : "••••••••••"}
        />
      </label>

      {setup ? (
        <label className="flex flex-col gap-2">
          <span className="text-[11px] uppercase font-tracking-wide text-cream/50">
            Confirm password
          </span>
          <input
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className={field}
            autoFocus
          />
        </label>
      ) : null}

      <p role="alert" aria-live="polite" className="min-h-[1.25rem] text-sm text-[#E9A08A]">
        {error}
      </p>

      <button
        type="submit"
        disabled={busy}
        className="group inline-flex min-h-[50px] items-center justify-center gap-3 rounded-full bg-gold px-8 text-sm font-semibold tracking-wide text-ink transition-colors duration-300 hover:bg-gold-light disabled:opacity-60"
      >
        {busy ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-ink/30 border-t-ink" />
        ) : null}
        {setup ? "Set password & sign in" : "Sign in"}
        {!busy ? (
          <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
            →
          </span>
        ) : null}
      </button>

      {setup ? (
        <button
          type="button"
          onClick={() => {
            setSetup(null);
            setError("");
          }}
          className="text-xs text-cream/45 transition-colors hover:text-gold"
        >
          Use a different email
        </button>
      ) : null}
    </form>
  );
}
