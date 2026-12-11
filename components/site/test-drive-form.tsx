"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Select, Textarea, labelClass } from "@/components/ui/input";
import { CheckIcon } from "@/components/icons";
import { TIME_SLOTS } from "@/lib/constants";
import { getDictionary, type Locale } from "@/lib/i18n";

interface VehicleOption {
  slug: string;
  name: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TODAY = new Date().toISOString().slice(0, 10);

export function TestDriveForm({
  vehicles,
  initialSlug,
  locale = "en",
}: {
  vehicles: VehicleOption[];
  initialSlug?: string;
  locale?: Locale;
}) {
  const dict = getDictionary(locale);
  const [values, setValues] = useState({
    fullName: "",
    email: "",
    phone: "",
    vehicle: initialSlug ?? "",
    preferredDate: "",
    preferredTime: "",
    message: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const update = (key: string) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setValues((current) => ({ ...current, [key]: event.target.value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  };

  const validate = (): Record<string, string> => {
    const next: Record<string, string> = {};
    if (values.fullName.trim().length < 2) next.fullName = dict.formErrors.fullName;
    if (!EMAIL_PATTERN.test(values.email.trim())) next.email = dict.formErrors.email;
    if (values.phone.replace(/\D/g, "").length < 7) next.phone = dict.formErrors.phone;
    if (!values.vehicle) next.vehicle = dict.formErrors.vehicle;
    if (!values.preferredDate) next.preferredDate = dict.formErrors.date;
    else if (values.preferredDate < TODAY) next.preferredDate = dict.formErrors.datePast;
    if (!values.preferredTime) next.preferredTime = dict.formErrors.time;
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
      const response = await fetch("/api/test-drives", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: values.fullName,
          email: values.email,
          phone: values.phone,
          vehicleId: values.vehicle,
          preferredDate: values.preferredDate,
          preferredTime: values.preferredTime,
          message: values.message || null,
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
          {dict.testDriveSuccess.title}
        </h3>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-fg/60">
          {dict.testDriveSuccess.body}
        </p>
        <Button
          variant="outline"
          size="sm"
          className="mt-8"
          onClick={() => {
            setSuccess(false);
            setValues({
              fullName: "",
              email: "",
              phone: "",
              vehicle: initialSlug ?? "",
              preferredDate: "",
              preferredTime: "",
              message: "",
            });
          }}
        >
          {dict.testDriveSuccess.again}
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="td-name" className={labelClass()}>
            {dict.formLabels.fullName}
          </label>
          <Input
            id="td-name"
            value={values.fullName}
            onChange={update("fullName")}
            placeholder={dict.formLabels.namePlaceholder}
            autoComplete="name"
            aria-invalid={errors.fullName ? true : undefined}
          />
          <FieldError>{errors.fullName}</FieldError>
        </div>
        <div>
          <label htmlFor="td-email" className={labelClass()}>
            {dict.formLabels.email}
          </label>
          <Input
            id="td-email"
            type="email"
            value={values.email}
            onChange={update("email")}
            placeholder={dict.formLabels.emailPlaceholder}
            autoComplete="email"
            aria-invalid={errors.email ? true : undefined}
          />
          <FieldError>{errors.email}</FieldError>
        </div>
        <div>
          <label htmlFor="td-phone" className={labelClass()}>
            {dict.formLabels.phone}
          </label>
          <Input
            id="td-phone"
            type="tel"
            value={values.phone}
            onChange={update("phone")}
            placeholder={dict.formLabels.phonePlaceholder}
            autoComplete="tel"
            aria-invalid={errors.phone ? true : undefined}
          />
          <FieldError>{errors.phone}</FieldError>
        </div>
        <div>
          <label htmlFor="td-vehicle" className={labelClass()}>
            {dict.formLabels.model}
          </label>
          <Select
            id="td-vehicle"
            value={values.vehicle}
            onChange={update("vehicle")}
            aria-invalid={errors.vehicle ? true : undefined}
          >
            <option value="">{dict.formLabels.selectModel}</option>
            {vehicles.map((vehicle) => (
              <option key={vehicle.slug} value={vehicle.slug}>
                {vehicle.name}
              </option>
            ))}
          </Select>
          <FieldError>{errors.vehicle}</FieldError>
        </div>
        <div>
          <label htmlFor="td-date" className={labelClass()}>
            {dict.formLabels.preferredDate}
          </label>
          <Input
            id="td-date"
            type="date"
            min={TODAY}
            value={values.preferredDate}
            onChange={update("preferredDate")}
            aria-invalid={errors.preferredDate ? true : undefined}
          />
          <FieldError>{errors.preferredDate}</FieldError>
        </div>
        <div>
          <label htmlFor="td-time" className={labelClass()}>
            {dict.formLabels.preferredTime}
          </label>
          <Select
            id="td-time"
            value={values.preferredTime}
            onChange={update("preferredTime")}
            aria-invalid={errors.preferredTime ? true : undefined}
          >
            <option value="">{dict.formLabels.selectTime}</option>
            {/* The submitted value stays the canonical English slot so the
                admin panel keeps working; only the label is localized. */}
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {dict.timeSlots[slot]}
              </option>
            ))}
          </Select>
          <FieldError>{errors.preferredTime}</FieldError>
        </div>
      </div>
      <div>
        <label htmlFor="td-message" className={labelClass()}>
          {dict.formLabels.message}
        </label>
        <Textarea
          id="td-message"
          value={values.message}
          onChange={update("message")}
          placeholder={dict.formLabels.messagePlaceholder}
        />
      </div>

      {submitError && (
        <p className="border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {submitError}
        </p>
      )}

      <Button type="submit" variant="solid" className="w-full" disabled={submitting}>
        {submitting ? dict.formLabels.submitting : dict.formLabels.submit}
      </Button>
    </form>
  );
}
