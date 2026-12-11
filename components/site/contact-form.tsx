"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Textarea, labelClass } from "@/components/ui/input";
import { CheckIcon } from "@/components/icons";
import { getDictionary, type Locale } from "@/lib/i18n";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactForm({ locale = "en" }: { locale?: Locale }) {
  const dict = getDictionary(locale);
  const [values, setValues] = useState({
    fullName: "",
    email: "",
    subject: "",
    message: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const update = (key: string) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setValues((current) => ({ ...current, [key]: event.target.value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError("");
    const next: Record<string, string> = {};
    if (values.fullName.trim().length < 2) next.fullName = dict.formErrors.fullName;
    if (!EMAIL_PATTERN.test(values.email.trim())) next.email = dict.formErrors.email;
    if (values.subject.trim().length < 2) next.subject = dict.formErrors.subject;
    if (values.message.trim().length < 10) next.message = dict.formErrors.message;
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: values.fullName,
          email: values.email,
          subject: values.subject,
          message: values.message,
        }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        setSubmitError(data?.error ?? dict.formErrors.generic);
        return;
      }
      setSuccess(true);
    } catch {
      setSubmitError(dict.formErrors.network);
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="flex flex-col items-center py-8 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full border border-accent/40 bg-accent/10">
          <CheckIcon className="h-6 w-6 text-accent" />
        </span>
        <h3 className="mt-6 text-2xl font-light tracking-wide text-fg">
          {dict.contactSuccess.title}
        </h3>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-fg/60">
          {dict.contactSuccess.body}
        </p>
        <Button
          variant="outline"
          size="sm"
          className="mt-8"
          onClick={() => {
            setSuccess(false);
            setValues({ fullName: "", email: "", subject: "", message: "" });
          }}
        >
          {dict.contactSuccess.again}
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="ct-name" className={labelClass()}>
            {dict.formLabels.fullName}
          </label>
          <Input
            id="ct-name"
            value={values.fullName}
            onChange={update("fullName")}
            placeholder={dict.formLabels.namePlaceholder}
            autoComplete="name"
            aria-invalid={errors.fullName ? true : undefined}
          />
          <FieldError>{errors.fullName}</FieldError>
        </div>
        <div>
          <label htmlFor="ct-email" className={labelClass()}>
            {dict.formLabels.email}
          </label>
          <Input
            id="ct-email"
            type="email"
            value={values.email}
            onChange={update("email")}
            placeholder={dict.formLabels.emailPlaceholder}
            autoComplete="email"
            aria-invalid={errors.email ? true : undefined}
          />
          <FieldError>{errors.email}</FieldError>
        </div>
      </div>
      <div>
        <label htmlFor="ct-subject" className={labelClass()}>
          {dict.formLabels.subject}
        </label>
        <Input
          id="ct-subject"
          value={values.subject}
          onChange={update("subject")}
          placeholder={dict.formLabels.subjectPlaceholder}
          aria-invalid={errors.subject ? true : undefined}
        />
        <FieldError>{errors.subject}</FieldError>
      </div>
      <div>
        <label htmlFor="ct-message" className={labelClass()}>
          {dict.formLabels.messagePlain}
        </label>
        <Textarea
          id="ct-message"
          value={values.message}
          onChange={update("message")}
          placeholder={dict.formLabels.contactMessagePlaceholder}
          className="min-h-36"
          aria-invalid={errors.message ? true : undefined}
        />
        <FieldError>{errors.message}</FieldError>
      </div>

      {submitError && (
        <p className="border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {submitError}
        </p>
      )}

      <Button type="submit" variant="solid" className="w-full" disabled={submitting}>
        {submitting ? dict.formLabels.contactSubmitting : dict.formLabels.contactSubmit}
      </Button>
    </form>
  );
}
