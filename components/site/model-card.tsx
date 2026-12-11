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
      className="card group flex h-full flex-col overflow-hidden"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <img
          src={vehicle.heroImage}
          alt={alt}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
        />
      </div>
      <div className="flex flex-1 flex-col p-6 md:p-7">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="display-3 text-fg">{vehicle.name}</h3>
          <p className="text-sm font-medium text-accent">{price}</p>
        </div>
        <p className="micro-label mt-3">{label}</p>
        <p className="body-text mt-3">{vehicle.tagline}</p>
        <p className="note-text mt-4">
          {power} · {dict.card.zeroTo100} {acceleration}
        </p>
        <span className="link-caps mt-7 pt-1">
          {dict.card.viewDetails}
          <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-300 rtl:rotate-180 group-hover:ltr:translate-x-1 group-hover:rtl:-translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
