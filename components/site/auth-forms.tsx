"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FieldError, Input, labelClass } from "@/components/ui/input";
import { LogoutIcon } from "@/components/icons";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function SignInForm({ locale = "en" }: { locale?: Locale }) {
  const router = useRouter();
  const dict = getDictionary(locale);
  const [values, setValues] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update =
    (key: "email" | "password") =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setValues((current) => ({ ...current, [key]: event.target.value }));
    };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (!EMAIL_PATTERN.test(values.email.trim()) || !values.password) {
      setError(dict.auth.errors.invalidCredentials);
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch("/api/user/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: values.email.trim().toLowerCase(),
          password: values.password,
        }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        setError(data?.error ?? dict.auth.errors.invalidCredentials);
        return;
      }
      router.push(localePath(locale, "/account"));
      router.refresh();
    } catch {
      setError(dict.formErrors.network);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <div>
        <label htmlFor="si-email" className={labelClass()}>
          {dict.auth.email}
        </label>
        <Input
          id="si-email"
          type="email"
          value={values.email}
          onChange={update("email")}
          placeholder={dict.formLabels.emailPlaceholder}
          autoComplete="email"
          dir="ltr"
        />
        <FieldError>{error}</FieldError>
      </div>
      <div>
        <label htmlFor="si-password" className={labelClass()}>
          {dict.auth.password}
        </label>
        <Input
          id="si-password"
          type="password"
          value={values.password}
          onChange={update("password")}
          placeholder="••••••••"
          autoComplete="current-password"
        />
      </div>
      <Button type="submit" variant="solid" className="w-full" disabled={submitting}>
        {submitting ? dict.auth.submitting : dict.auth.submitSignIn}
      </Button>
    </form>
  );
}

export function SignUpForm({ locale = "en" }: { locale?: Locale }) {
  const router = useRouter();
  const dict = getDictionary(locale);
  const [values, setValues] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update =
    (key: keyof typeof values) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setValues((current) => ({ ...current, [key]: event.target.value }));
      setErrors((current) => ({ ...current, [key]: "" }));
    };

  const validate = (): Record<string, string> => {
    const next: Record<string, string> = {};
    if (values.name.trim().length < 2) next.name = dict.auth.errors.name;
    if (!EMAIL_PATTERN.test(values.email.trim())) next.email = dict.auth.errors.email;
    if (values.password.length < 8) next.password = dict.auth.errors.password;
    if (values.password !== values.confirmPassword)
      next.confirmPassword = dict.auth.errors.confirmPassword;
    return next;
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError("");
    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    try {
      const response = await fetch("/api/user/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim().toLowerCase(),
          phone: values.phone.trim(),
          password: values.password,
        }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        setSubmitError(data?.error ?? dict.formErrors.generic);
        return;
      }
      router.push(localePath(locale, "/account"));
      router.refresh();
    } catch {
      setSubmitError(dict.formErrors.network);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="su-name" className={labelClass()}>
            {dict.auth.name}
          </label>
          <Input
            id="su-name"
            value={values.name}
            onChange={update("name")}
            placeholder={dict.formLabels.namePlaceholder}
            autoComplete="name"
          />
          <FieldError>{errors.name}</FieldError>
        </div>
        <div>
          <label htmlFor="su-email" className={labelClass()}>
            {dict.auth.email}
          </label>
          <Input
            id="su-email"
            type="email"
            value={values.email}
            onChange={update("email")}
            placeholder={dict.formLabels.emailPlaceholder}
            autoComplete="email"
            dir="ltr"
          />
          <FieldError>{errors.email}</FieldError>
        </div>
        <div>
          <label htmlFor="su-phone" className={labelClass()}>
            {dict.auth.phone}
          </label>
          <Input
            id="su-phone"
            type="tel"
            value={values.phone}
            onChange={update("phone")}
            placeholder={dict.formLabels.phonePlaceholder}
            autoComplete="tel"
            dir="ltr"
          />
        </div>
        <div>
          <label htmlFor="su-password" className={labelClass()}>
            {dict.auth.password}
          </label>
          <Input
            id="su-password"
            type="password"
            value={values.password}
            onChange={update("password")}
            placeholder="••••••••"
            autoComplete="new-password"
          />
          <FieldError>{errors.password}</FieldError>
          <p className="mt-1.5 text-xs text-fg/40">{dict.auth.passwordHint}</p>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="su-confirm" className={labelClass()}>
            {dict.auth.confirmPassword}
          </label>
          <Input
            id="su-confirm"
            type="password"
            value={values.confirmPassword}
            onChange={update("confirmPassword")}
            placeholder="••••••••"
            autoComplete="new-password"
          />
          <FieldError>{errors.confirmPassword}</FieldError>
        </div>
      </div>

      {submitError && (
        <p className="border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-500 dark:text-rose-300">
          {submitError}
        </p>
      )}

      <Button type="submit" variant="solid" className="w-full" disabled={submitting}>
        {submitting ? dict.auth.submitting : dict.auth.submitSignUp}
      </Button>
    </form>
  );
}

export function LogoutButton({ locale = "en" }: { locale?: Locale }) {
  const dict = getDictionary(locale);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await fetch("/api/user/logout", { method: "POST" });
        } catch {
          /* best-effort */
        }
        window.location.href = localePath(locale, "/");
      }}
      className="inline-flex items-center gap-2 border border-fg/25 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-fg/80 transition-colors hover:border-accent/70 hover:text-accent"
    >
      <LogoutIcon className="h-3.5 w-3.5" />
      {dict.account.signOut}
    </button>
  );
}
