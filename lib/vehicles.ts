import type { Vehicle } from "@prisma/client";

const CURATED_HIGHLIGHTS: Record<string, string[]> = {
  "lucano-l7": [
    "1.6L TGDI turbo with 197 hp and 290 Nm",
    "7-speed dual-clutch transmission",
    "Level-2 driver assistance and a 490-litre boot",
    "Intelligent all-wheel-drive versions offered",
  ],
  "lucano-l8": [
    "2.0L TGDI turbo with 245 hp and 390 Nm",
    "Three rows of seats for seven",
    "2,820 mm wheelbase and 181 mm of ground clearance",
    "All-wheel drive as standard",
  ],
  "fownix-f8": [
    "2.0L TGDI turbo with 254 hp and 390 Nm",
    "Seven seats across three rows",
    "7-speed dual-clutch transmission",
    "All-wheel-drive versions offered",
  ],
  "fownix-fx": [
    "1.6L GDI turbo with 197 hp and 290 Nm",
    "7-speed wet dual-clutch transmission",
    "0-100 km/h in 8.0 seconds",
    "360-degree camera and six airbags",
  ],
  "haval-h6-hev": [
    "243 hp combined hybrid output",
    "530 Nm of system torque",
    "About 5 litres per 100 km combined",
    "DHT dedicated hybrid transmission",
  ],
  "gac-gs8": [
    "2.0L GDI turbo with 248 hp and 400 Nm",
    "All-wheel drive",
    "Seven seats across three rows",
    "6-speed automatic transmission",
  ],
  "kmc-j7": [
    "1.5L GDI turbo with 172 hp and 300 Nm",
    "6-speed automatic transmission",
    "Panoramic sunroof and 360-degree camera",
    "10.4-inch central touchscreen",
  ],
};

export function getHighlights(vehicle: Vehicle): string[] {
  const curated = CURATED_HIGHLIGHTS[vehicle.slug];
  if (curated && curated.length > 0) return curated;
  return [
    `${vehicle.power} and ${vehicle.torque} of torque`,
    `0-100 km/h in ${vehicle.acceleration}`,
    `${vehicle.seats} seats with ${vehicle.transmission} transmission`,
    vehicle.range
      ? `${vehicle.range} of range on a single charge`
      : `Drivetrain: ${vehicle.drivetrain}`,
  ];
}

/**
 * Parses the optional Farsi highlights JSON column. Returns an empty array
 * when the field is null/invalid, so callers can fall back to the English
 * highlights.
 */
export function parseHighlightsFa(vehicle: Vehicle): string[] {
  if (!vehicle.highlightsFa) return [];
  try {
    const parsed: unknown = JSON.parse(vehicle.highlightsFa);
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

/**
 * Locale-aware highlights: Farsi highlights from the database when present,
 * English highlights otherwise.
 */
export function getHighlightsLocale(vehicle: Vehicle, locale: "en" | "fa"): string[] {
  if (locale === "fa") {
    const fa = parseHighlightsFa(vehicle);
    if (fa.length > 0) return fa;
  }
  return getHighlights(vehicle);
}

// ---------------------------------------------------------------------------
// Locale-aware vehicle fields (Farsi falls back to the English value when
// the optional Farsi column is empty).
// ---------------------------------------------------------------------------

export function vehicleName(vehicle: Vehicle, locale: "en" | "fa"): string {
  return locale === "fa" ? (vehicle.nameFa ?? vehicle.name) : vehicle.name;
}

export function vehicleTagline(vehicle: Vehicle, locale: "en" | "fa"): string {
  return locale === "fa" ? (vehicle.taglineFa ?? vehicle.tagline) : vehicle.tagline;
}

export function vehicleDescription(vehicle: Vehicle, locale: "en" | "fa"): string {
  return locale === "fa"
    ? (vehicle.descriptionFa ?? vehicle.description)
    : vehicle.description;
}
