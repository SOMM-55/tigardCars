"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FieldError, Input, labelClass } from "@/components/ui/input";

const DEMO_ACCOUNTS: Array<[string, string, string]> = [
  ["admin@tigardcars.com", "TigardAdmin2026!", "Management"],
  ["sales@tigardcars.com", "TigardSales2026!", "Sales"],
  ["finance@tigardcars.com", "TigardFinance2026!", "Finance"],
  ["service@tigardcars.com", "TigardService2026!", "Service"],
  ["marketing@tigardcars.com", "TigardMarketing2026!", "Marketing"],
];

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Please enter your email address and password.");
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        setError(data?.error ?? "Invalid email or password.");
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <div>
        <label htmlFor="login-email" className={labelClass()}>
          Email address
        </label>
        <Input
          id="login-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="admin@tigardcars.com"
          autoComplete="email"
        />
        <FieldError>{error}</FieldError>
      </div>
      <div>
        <label htmlFor="login-password" className={labelClass()}>
          Password
        </label>
        <Input
          id="login-password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Your password"
          autoComplete="current-password"
        />
      </div>
      <Button type="submit" variant="solid" className="w-full" disabled={submitting}>
        {submitting ? "Signing in..." : "Sign In"}
      </Button>
      <div className="rounded-md border border-line bg-fg/[0.04] p-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-fg/40">
          Demo accounts — one per department cartable
        </p>
        <ul dir="ltr" className="mt-2 space-y-1 text-xs leading-relaxed text-fg/60">
          {DEMO_ACCOUNTS.map(([demoEmail, demoPassword, dept]) => (
            <li key={demoEmail}>
              {demoEmail} — {demoPassword} ({dept})
            </li>
          ))}
        </ul>
      </div>
      <p className="text-center text-xs text-fg/40">
        <Link href="/" className="transition-colors hover:text-fg/80">
          Return to the showroom
        </Link>
      </p>
    </form>
  );
}
