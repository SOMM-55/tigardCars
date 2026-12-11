"use client";

import { useState } from "react";
import { ModelCard, categoryLabel, type ModelCardData } from "@/components/site/model-card";
import { StaggerContainer, StaggerItem } from "@/components/site/motion";
import { VEHICLE_CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { getDictionary, type Locale } from "@/lib/i18n";

export function ModelsBrowser({
  vehicles,
  locale = "en",
}: {
  vehicles: ModelCardData[];
  locale?: Locale;
}) {
  const dict = getDictionary(locale);
  const [category, setCategory] = useState<string>("ALL");

  const filtered =
    category === "ALL"
      ? vehicles
      : vehicles.filter((vehicle) => vehicle.category === category);
  const countFor = (value: string) =>
    value === "ALL"
      ? vehicles.length
      : vehicles.filter((vehicle) => vehicle.category === value).length;

  const formatCount = (count: number) =>
    locale === "fa"
      ? new Intl.NumberFormat("fa-IR").format(count)
      : String(count);

  return (
    <div>
      <div className="flex flex-wrap gap-2.5" role="group" aria-label={dict.models.filterAria}>
        {["ALL", ...VEHICLE_CATEGORIES].map((value) => {
          const active = category === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => setCategory(value)}
              aria-pressed={active}
              className={cn(
                "rounded-full border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors",
                active
                  ? "border-fg bg-fg text-ink"
                  : "border-fg/20 text-fg/60 hover:border-fg/45 hover:text-fg"
              )}
            >
              {value === "ALL"
                ? `${dict.models.filterAll} (${formatCount(countFor(value))})`
                : `${categoryLabel(value, locale)} (${formatCount(countFor(value))})`}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 border border-line bg-panel p-16 text-center text-sm text-fg/50">
          {dict.models.noResults}
        </div>
      ) : (
        <StaggerContainer className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((vehicle) => (
            <StaggerItem key={vehicle.slug}>
              <ModelCard vehicle={vehicle} locale={locale} />
            </StaggerItem>
          ))}
        </StaggerContainer>
      )}
    </div>
  );
}
