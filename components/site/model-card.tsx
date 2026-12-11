import Link from "next/link";
import type { VehicleCategory } from "@/lib/constants";
import { formatPriceLocale, formatSpecFa } from "@/lib/utils";
import { ArrowRightIcon } from "@/components/icons";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";

export interface ModelCardData {
  slug: string;
  name: string;
  category: string;
  tagline: string;
  price: number;
  heroImage: string;
  power: string;
  acceleration: string;
}

export function categoryLabel(category: string, locale: Locale = "en"): string {
  const dict = getDictionary(locale);
  return dict.categories[category as VehicleCategory] ?? category;
}

export function ModelCard({
  vehicle,
  locale = "en",
}: {
  vehicle: ModelCardData;
  locale?: Locale;
}) {
  const dict = getDictionary(locale);
  const label = categoryLabel(vehicle.category, locale);
  const price = formatPriceLocale(vehicle.price, locale);
  const power = locale === "fa" ? formatSpecFa(vehicle.power) : vehicle.power;
  const acceleration =
    locale === "fa" ? formatSpecFa(vehicle.acceleration) : vehicle.acceleration;
  const alt =
    locale === "fa"
      ? `${vehicle.name} — ${label} لوکس تیگارد`
      : `${vehicle.name} — Tigard luxury ${label.toLowerCase()}`;

  return (
    <Link
      href={localePath(locale, `/models/${vehicle.slug}`)}
      className="group flex h-full flex-col overflow-hidden border border-line bg-panel transition-all duration-300 hover:border-accent/40 hover:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.8)]"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <img
          src={vehicle.heroImage}
          alt={alt}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      </div>
      <div className="flex flex-1 flex-col p-5 md:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-accent">
              {label}
            </p>
            <h3 className="mt-2 text-base font-medium tracking-wide text-fg md:text-lg">
              {vehicle.name}
            </h3>
          </div>
          <p className="whitespace-nowrap text-sm font-medium text-accent">{price}</p>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-fg/50">{vehicle.tagline}</p>
        <p className="mt-4 text-[11px] uppercase tracking-[0.2em] text-fg/40">
          {power} · {dict.card.zeroTo100} {acceleration}
        </p>
        <span className="mt-auto inline-flex items-center gap-2 pt-6 text-xs font-semibold uppercase tracking-[0.22em] text-fg/70 transition-colors group-hover:text-accent">
          {dict.card.viewDetails}
          <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-300 rtl:rotate-180 group-hover:ltr:translate-x-1 group-hover:rtl:-translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
