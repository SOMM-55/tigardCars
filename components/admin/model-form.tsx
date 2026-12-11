"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, buttonClass } from "@/components/ui/button";
import {
  FieldError,
  Input,
  Select,
  Textarea,
  labelClass,
} from "@/components/ui/input";
import { VEHICLE_CATEGORIES, CATEGORY_LABELS, VEHICLE_STATUSES } from "@/lib/constants";
import { slugify } from "@/lib/utils";
import type { VehicleCategory, VehicleStatus } from "@/lib/constants";

export interface ModelFormValues {
  name: string;
  slug: string;
  category: string;
  tagline: string;
  description: string;
  price: string;
  heroImage: string;
  gallery: string;
  videoUrl: string;
  power: string;
  torque: string;
  acceleration: string;
  topSpeed: string;
  range: string;
  drivetrain: string;
  seats: string;
  transmission: string;
  featured: boolean;
  status: string;
  // Optional Farsi content (Persian). Empty means "fall back to English".
  nameFa: string;
  taglineFa: string;
  descriptionFa: string;
  highlightsFa: string;
}

const EMPTY_VALUES: ModelFormValues = {
  name: "",
  slug: "",
  category: "SEDAN",
  tagline: "",
  description: "",
  price: "",
  heroImage: "",
  gallery: "",
  videoUrl: "",
  power: "",
  torque: "",
  acceleration: "",
  topSpeed: "",
  range: "",
  drivetrain: "",
  seats: "",
  transmission: "",
  featured: false,
  status: "DRAFT",
  nameFa: "",
  taglineFa: "",
  descriptionFa: "",
  highlightsFa: "",
};

const HTTP_URL = /^https?:\/\/\S+$/i;

function Field({
  label,
  error,
  children,
  className,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className={labelClass("light")}>{label}</label>
      {children}
      <FieldError tone="light">{error}</FieldError>
    </div>
  );
}

export function ModelForm({
  initial,
  vehicleId,
}: {
  initial?: ModelFormValues;
  vehicleId?: string;
}) {
  const router = useRouter();
  const [values, setValues] = useState<ModelFormValues>(initial ?? EMPTY_VALUES);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial?.slug));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const set = (key: keyof ModelFormValues, value: string | boolean) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  };

  const onNameChange = (value: string) => {
    setValues((current) => ({
      ...current,
      name: value,
      slug: slugTouched ? current.slug : slugify(value),
    }));
    setErrors((current) => ({ ...current, name: "", slug: "" }));
  };

  const validate = (): Record<string, string> => {
    const next: Record<string, string> = {};
    if (values.name.trim().length < 2) next.name = "Name is required.";
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(values.slug) || values.slug.length < 3)
      next.slug = "Slug must be lowercase letters, numbers and hyphens.";
    if (values.tagline.trim().length < 2) next.tagline = "Tagline is required.";
    if (values.description.trim().length < 10)
      next.description = "Description must be at least 10 characters.";
    if (!/^\d+$/.test(values.price.trim()) || Number(values.price) < 1000)
      next.price = "Price must be a whole number of at least 1,000.";
    if (!HTTP_URL.test(values.heroImage.trim()))
      next.heroImage = "Hero image must be a valid http(s) URL.";
    const galleryLines = values.gallery
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
    if (galleryLines.some((line) => !HTTP_URL.test(line)))
      next.gallery = "Every gallery line must be a valid http(s) URL.";
    const videoUrl = values.videoUrl.trim();
    if (videoUrl && !HTTP_URL.test(videoUrl) && !videoUrl.startsWith("/")) {
      next.videoUrl =
        "Video URL must be a http(s) URL or an absolute path like /videos/engine.mp4.";
    }
    for (const key of ["power", "torque", "acceleration", "topSpeed", "drivetrain", "transmission"] as const) {
      if (!values[key].trim()) {
        const labels: Record<string, string> = {
          power: "Power",
          torque: "Torque",
          acceleration: "Acceleration",
          topSpeed: "Engine",
          drivetrain: "Drivetrain",
          transmission: "Transmission",
        };
        next[key] = `${labels[key]} is required.`;
      }
    }
    if (!/^\d+$/.test(values.seats.trim()) || Number(values.seats) < 1 || Number(values.seats) > 9)
      next.seats = "Seats must be a number between 1 and 9.";
    return next;
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError("");
    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    const payload = {
      name: values.name.trim(),
      slug: values.slug.trim(),
      category: values.category,
      tagline: values.tagline.trim(),
      description: values.description.trim(),
      price: Number(values.price),
      heroImage: values.heroImage.trim(),
      gallery: values.gallery
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 0),
      videoUrl: values.videoUrl.trim() || null,
      power: values.power.trim(),
      torque: values.torque.trim(),
      acceleration: values.acceleration.trim(),
      topSpeed: values.topSpeed.trim(),
      range: values.range.trim() || null,
      drivetrain: values.drivetrain.trim(),
      seats: Number(values.seats),
      transmission: values.transmission.trim(),
      featured: values.featured,
      status: values.status,
      nameFa: values.nameFa.trim() || null,
      taglineFa: values.taglineFa.trim() || null,
      descriptionFa: values.descriptionFa.trim() || null,
      highlightsFa: values.highlightsFa
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 0),
    };

    try {
      const isEdit = vehicleId !== undefined;
      const response = await fetch(
        isEdit ? `/api/admin/vehicles/${vehicleId}` : "/api/admin/vehicles",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        setSubmitError(data?.error ?? "Failed to save the model.");
        return;
      }
      router.push("/admin/models");
      router.refresh();
    } catch {
      setSubmitError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <section className="rounded-lg border border-line bg-raised p-5 sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-fg/55">
          Basics
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Name" error={errors.name}>
            <Input
              tone="light"
              value={values.name}
              onChange={(event) => onNameChange(event.target.value)}
              placeholder="TIGARD AURELIA S9"
            />
          </Field>
          <Field label="Slug" error={errors.slug}>
            <Input
              tone="light"
              value={values.slug}
              onChange={(event) => {
                setSlugTouched(true);
                set("slug", event.target.value);
              }}
              placeholder="aurelia-s9"
            />
          </Field>
          <Field label="Category">
            <Select
              tone="light"
              value={values.category}
              onChange={(event) => set("category", event.target.value)}
            >
              {VEHICLE_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {CATEGORY_LABELS[category as VehicleCategory]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Tagline" error={errors.tagline}>
            <Input
              tone="light"
              value={values.tagline}
              onChange={(event) => set("tagline", event.target.value)}
              placeholder="The flagship. Redefined."
            />
          </Field>
          <Field label="Description" error={errors.description} className="sm:col-span-2">
            <Textarea
              tone="light"
              rows={4}
              value={values.description}
              onChange={(event) => set("description", event.target.value)}
              placeholder="Two to three sentences of premium marketing copy."
            />
          </Field>
        </div>
      </section>

      <section className="rounded-lg border border-line bg-raised p-5 sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-fg/55">
          Farsi content (optional)
        </h2>
        <p className="mt-1 text-xs text-fg/45">
          Persian translations for the Farsi pages. Leave empty to show the
          English content instead. Model names normally stay in Latin script.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Farsi display name (optional)">
            <Input
              tone="light"
              dir="rtl"
              lang="fa"
              value={values.nameFa}
              onChange={(event) => set("nameFa", event.target.value)}
              placeholder="فارسی"
            />
          </Field>
          <Field label="Farsi tagline (optional)">
            <Input
              tone="light"
              dir="rtl"
              lang="fa"
              value={values.taglineFa}
              onChange={(event) => set("taglineFa", event.target.value)}
              placeholder="پرچمدار. بازتعریف‌شده."
            />
          </Field>
          <Field label="Farsi description (optional)" className="sm:col-span-2">
            <Textarea
              tone="light"
              dir="rtl"
              lang="fa"
              rows={4}
              value={values.descriptionFa}
              onChange={(event) => set("descriptionFa", event.target.value)}
              placeholder="۲ تا ۳ جمله‌ی توضیح بازاریابی به فارسی."
            />
          </Field>
          <Field
            label="Farsi highlights (one per line, optional)"
            className="sm:col-span-2"
          >
            <Textarea
              tone="light"
              dir="rtl"
              lang="fa"
              rows={4}
              value={values.highlightsFa}
              onChange={(event) => set("highlightsFa", event.target.value)}
              placeholder={"نکته‌ی برجسته‌ی اول\nنکته‌ی برجسته‌ی دوم"}
            />
          </Field>
        </div>
      </section>

      <section className="rounded-lg border border-line bg-raised p-5 sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-fg/55">
          Pricing and imagery
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Price (million Toman)" error={errors.price}>
            <Input
              tone="light"
              inputMode="numeric"
              value={values.price}
              onChange={(event) => set("price", event.target.value)}
              placeholder="10200"
            />
          </Field>
          <Field label="Hero image URL" error={errors.heroImage}>
            <Input
              tone="light"
              value={values.heroImage}
              onChange={(event) => set("heroImage", event.target.value)}
              placeholder="https://..."
            />
          </Field>
          <Field
            label="Gallery URLs (one per line)"
            error={errors.gallery}
            className="sm:col-span-2"
          >
            <Textarea
              tone="light"
              rows={4}
              value={values.gallery}
              onChange={(event) => set("gallery", event.target.value)}
              placeholder={"https://...\nhttps://..."}
            />
          </Field>
          <Field label="Video URL (optional)" error={errors.videoUrl}>
            <Input
              tone="light"
              value={values.videoUrl}
              onChange={(event) => set("videoUrl", event.target.value)}
              placeholder="/videos/engine.mp4"
            />
          </Field>
        </div>
      </section>

      <section className="rounded-lg border border-line bg-raised p-5 sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-fg/55">
          Performance
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Power" error={errors.power}>
            <Input
              tone="light"
              value={values.power}
              onChange={(event) => set("power", event.target.value)}
              placeholder="625 hp"
            />
          </Field>
          <Field label="Torque" error={errors.torque}>
            <Input
              tone="light"
              value={values.torque}
              onChange={(event) => set("torque", event.target.value)}
              placeholder="900 Nm"
            />
          </Field>
          <Field label="Acceleration (0-100 km/h)" error={errors.acceleration}>
            <Input
              tone="light"
              value={values.acceleration}
              onChange={(event) => set("acceleration", event.target.value)}
              placeholder="≈ 8.0s"
            />
          </Field>
          <Field label="Engine" error={errors.topSpeed}>
            <Input
              tone="light"
              value={values.topSpeed}
              onChange={(event) => set("topSpeed", event.target.value)}
              placeholder="2.0L TGDI"
            />
          </Field>
          <Field label="Range (electric models, optional)">
            <Input
              tone="light"
              value={values.range}
              onChange={(event) => set("range", event.target.value)}
              placeholder="610 km"
            />
          </Field>
          <Field label="Seats" error={errors.seats}>
            <Input
              tone="light"
              inputMode="numeric"
              value={values.seats}
              onChange={(event) => set("seats", event.target.value)}
              placeholder="5"
            />
          </Field>
          <Field label="Drivetrain" error={errors.drivetrain}>
            <Input
              tone="light"
              value={values.drivetrain}
              onChange={(event) => set("drivetrain", event.target.value)}
              placeholder="AWD"
            />
          </Field>
          <Field label="Transmission" error={errors.transmission}>
            <Input
              tone="light"
              value={values.transmission}
              onChange={(event) => set("transmission", event.target.value)}
              placeholder="8-speed automatic"
            />
          </Field>
        </div>
      </section>

      <section className="rounded-lg border border-line bg-raised p-5 sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-fg/55">
          Visibility
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Status">
            <Select
              tone="light"
              value={values.status}
              onChange={(event) => set("status", event.target.value)}
            >
              {VEHICLE_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status.charAt(0) + status.slice(1).toLowerCase()}
                </option>
              ))}
            </Select>
          </Field>
          <div className="flex items-end pb-2">
            <label className="flex items-center gap-3 text-sm font-medium text-fg/75">
              <input
                type="checkbox"
                checked={values.featured}
                onChange={(event) => set("featured", event.target.checked)}
                className="h-4 w-4 rounded border-line accent-fg"
              />
              Feature on homepage
            </label>
          </div>
        </div>
      </section>

      {submitError && (
        <p className="rounded-md border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-500 dark:text-rose-300">
          {submitError}
        </p>
      )}

      <div className="flex items-center justify-end gap-3">
        <Link href="/admin/models" className={buttonClass("outline-light")}>
          Cancel
        </Link>
        <Button
          type="submit"
          variant="solid-light"
          disabled={submitting}
        >
          {submitting ? "Saving..." : vehicleId ? "Save changes" : "Create model"}
        </Button>
      </div>
    </form>
  );
}
