export function cn(
  ...classes: Array<string | false | null | undefined>
): string {
  return classes.filter(Boolean).join(" ");
}

export function formatDateUTC(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Locale-aware date: English keeps the UTC short format; Farsi renders the
 * Persian (solar Hijri) calendar via the fa-IR locale.
 */
export function formatDateLocale(iso: string, locale: string): string {
  if (locale === "fa") {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(date);
  }
  return formatDateUTC(iso);
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function parseGallery(gallery: string): string[] {
  try {
    const parsed: unknown = JSON.parse(gallery);
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (item): item is string => typeof item === "string" && item.length > 0
      );
    }
    return [];
  } catch {
    return [];
  }
}

// ---------------------------------------------------------------------------
// Farsi (fa) formatting helpers
// ---------------------------------------------------------------------------

const PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

/** Maps ASCII digits to Persian digits (decimal point and group separators included). */
export function toPersianDigits(value: string): string {
  return value
    .replace(/[0-9]/g, (digit) => PERSIAN_DIGITS[Number(digit)])
    .replace(/(\d)\.(\d)/g, "$1\u066B$2")
    .replace(/(\d),(\d)/g, "$1\u066C$2")
    .replace(/[۰-۹]\./g, (m) => m.replace(".", "\u066B"))
    .replace(/[۰-۹],/g, (m) => m.replace(",", "\u066C"));
}

/**
 * Admin-side price display. The catalog stores guide prices in millions of
 * toman (e.g. 10,200 = 10,200 million = 10.2 billion toman).
 */
export function formatPrice(price: number): string {
  return `${new Intl.NumberFormat("en-US").format(price)} M Toman`;
}

/** «۱۰٬۲۰۰ میلیون تومان» */
export function formatPriceFa(price: number): string {
  return `${new Intl.NumberFormat("fa-IR").format(price)} میلیون تومان`;
}

/**
 * Public guide price in billions of toman, e.g. "From 10.2 bn Toman" /
 * «از ۱۰٫۲ میلیارد تومان». Prices are market guides, not quotes.
 */
export function formatGuidePrice(price: number, locale: string): string {
  const bn = price / 1000;
  if (locale === "fa") {
    const formatted = new Intl.NumberFormat("fa-IR", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 1,
    }).format(bn);
    return `از ${formatted} میلیارد تومان`;
  }
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  }).format(bn);
  return `From ${formatted} bn Toman`;
}

/** Back-compatible alias used by the public pages. */
export function formatPriceLocale(price: number, locale: string): string {
  return formatGuidePrice(price, locale);
}

/** Persian translations for spec fragments such as units and drivetrain terms. */
const SPEC_UNIT_RULES: Array<[RegExp, string]> = [
  [/(\d)\s*-\s*(\d+)\s*km\/h\b/gi, "$1 تا $2 کیلومتر بر ساعت"],
  [/km\/h\b/gi, "کیلومتر بر ساعت"],
  [/\bkm\b/gi, "کیلومتر"],
  [/\bhp\b/gi, "اسب بخار"],
  [/\bNm\b/gi, "نیوتون‌متر"],
  [/(\d)\s*s\b/g, "$1 ثانیه"],
  [/\bDual-motor AWD\b/gi, "دو موتور، چهارچرخ محرک"],
  [/\(AWD optional\)/gi, "(چهارچرخ محرک، اختیاری)"],
  [/\bAWD\b/g, "چهارچرخ محرک"],
  [/\bRWD\b/g, "دیفرانسیل عقب"],
  [/\bFWD\b/g, "دیفرانسیل جلو"],
  [/Single-speed automatic/gi, "اتوماتیک تک‌سرعته"],
  [/(\d+)-speed wet dual-clutch/gi, "دوکلاچه‌ی خیس $1 سرعته"],
  [/(\d+)-speed dual-clutch/gi, "دوکلاچه $1 سرعته"],
  [/(\d+)-speed automatic/gi, "اتوماتیک $1 سرعته"],
  [/DHT hybrid/gi, "دی‌اچ‌تی مخصوص هیبرید"],
  [/(\d\.\d)\s*L\b/g, "$1 لیتر"],
  [/\bTGDI\b/g, "توربوی تزریق مستقیم"],
  [/\bGDI\b/g, "تزریق مستقیم"],
  [/\bturbo\b/gi, "توربو"],
  [/\bhybrid\b/gi, "هیبریدی"],
];

/**
 * Converts an English spec value (power, torque, acceleration, engine,
 * drivetrain, transmission) into natural Farsi with Persian digits.
 */
export function formatSpecFa(value: string): string {
  let result = value;
  for (const [pattern, replacement] of SPEC_UNIT_RULES) {
    result = result.replace(pattern, replacement);
  }
  return toPersianDigits(result);
}
