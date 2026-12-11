import {
  VEHICLE_CATEGORIES,
  VEHICLE_STATUSES,
  type VehicleCategory,
  type VehicleStatus,
} from "./constants";

export interface VehicleInput {
  name: string;
  slug: string;
  category: VehicleCategory;
  tagline: string;
  description: string;
  price: number;
  heroImage: string;
  gallery: string[];
  videoUrl: string | null;
  power: string;
  torque: string;
  acceleration: string;
  topSpeed: string;
  range: string | null;
  drivetrain: string;
  seats: number;
  transmission: string;
  featured: boolean;
  status: VehicleStatus;
  // Optional Farsi content: empty values are stored as null so the public
  // Farsi pages fall back to the English content.
  nameFa: string | null;
  taglineFa: string | null;
  descriptionFa: string | null;
  highlightsFa: string[] | null;
}

const isHttpUrl = (value: string) => /^https?:\/\/\S+$/i.test(value);

function asInt(value: unknown): number | null {
  if (typeof value === "number" && Number.isInteger(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value.trim());
    return Number.isInteger(parsed) ? parsed : null;
  }
  return null;
}

export function parseVehiclePayload(
  body: unknown
): { data?: VehicleInput; error?: string } {
  if (typeof body !== "object" || body === null) {
    return { error: "Invalid request body." };
  }
  const raw = body as Record<string, unknown>;
  const str = (key: string) =>
    typeof raw[key] === "string" ? (raw[key] as string).trim() : "";

  const name = str("name");
  if (name.length < 2 || name.length > 120) {
    return { error: "Name must be between 2 and 120 characters." };
  }

  const slug = str("slug");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length < 3 || slug.length > 80) {
    return {
      error:
        "Slug must be 3-80 characters of lowercase letters, numbers and hyphens.",
    };
  }

  const category = str("category");
  if (!VEHICLE_CATEGORIES.includes(category as VehicleCategory)) {
    return { error: "Category is invalid." };
  }

  const tagline = str("tagline");
  if (tagline.length < 2 || tagline.length > 160) {
    return { error: "Tagline must be between 2 and 160 characters." };
  }

  const description = str("description");
  if (description.length < 10 || description.length > 4000) {
    return { error: "Description must be between 10 and 4000 characters." };
  }

  const price = asInt(raw.price);
  if (price === null || price < 1000 || price > 5000000) {
    return { error: "Price must be an integer between 1,000 and 5,000,000." };
  }

  const heroImage = str("heroImage");
  if (!isHttpUrl(heroImage)) {
    return { error: "Hero image must be a valid http(s) URL." };
  }

  const videoUrl = str("videoUrl");
  if (videoUrl && !isHttpUrl(videoUrl) && !videoUrl.startsWith("/")) {
    return {
      error: "Video URL must be a valid http(s) URL or an absolute path such as /videos/engine.mp4.",
    };
  }

  let gallery: string[] = [];
  if (Array.isArray(raw.gallery)) {
    gallery = raw.gallery
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  } else if (typeof raw.gallery === "string") {
    gallery = raw.gallery
      .split("\n")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  }
  if (gallery.length > 12) {
    return { error: "Gallery cannot contain more than 12 images." };
  }
  if (gallery.some((item) => !isHttpUrl(item))) {
    return { error: "Every gallery entry must be a valid http(s) URL." };
  }

  const specFields: Array<[string, string]> = [
    ["power", "Power"],
    ["torque", "Torque"],
    ["acceleration", "Acceleration"],
    ["topSpeed", "Engine"],
    ["drivetrain", "Drivetrain"],
    ["transmission", "Transmission"],
  ];
  for (const [key, label] of specFields) {
    const value = str(key);
    if (value.length < 1 || value.length > 60) {
      return { error: `${label} is required (max 60 characters).` };
    }
  }

  const rangeValue = str("range");
  if (rangeValue.length > 40) {
    return { error: "Range must be at most 40 characters." };
  }

  const seats = asInt(raw.seats);
  if (seats === null || seats < 1 || seats > 9) {
    return { error: "Seats must be an integer between 1 and 9." };
  }

  const featured = raw.featured === true || raw.featured === "true";

  const status = str("status");
  if (!VEHICLE_STATUSES.includes(status as VehicleStatus)) {
    return { error: "Status is invalid." };
  }

  // Optional Farsi fields (all nullable).
  const optionalText = (key: string, max: number): string | null => {
    const value = str(key);
    if (value.length > max) return null;
    return value || null;
  };

  const nameFa = optionalText("nameFa", 120);
  if (raw.nameFa != null && nameFa === null) {
    return { error: "Farsi name must be at most 120 characters." };
  }
  const taglineFa = optionalText("taglineFa", 160);
  if (raw.taglineFa != null && taglineFa === null) {
    return { error: "Farsi tagline must be at most 160 characters." };
  }
  const descriptionFa = optionalText("descriptionFa", 4000);
  if (raw.descriptionFa != null && descriptionFa === null) {
    return { error: "Farsi description must be at most 4000 characters." };
  }

  let highlightsFa: string[] | null = null;
  if (Array.isArray(raw.highlightsFa)) {
    highlightsFa = raw.highlightsFa
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  } else if (typeof raw.highlightsFa === "string") {
    highlightsFa = raw.highlightsFa
      .split("\n")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  }
  if (highlightsFa) {
    if (highlightsFa.length > 12) {
      return { error: "Farsi highlights cannot contain more than 12 items." };
    }
    if (highlightsFa.some((item) => item.length > 200)) {
      return { error: "Each Farsi highlight must be at most 200 characters." };
    }
    highlightsFa = highlightsFa.length > 0 ? highlightsFa : null;
  }

  return {
    data: {
      name,
      slug,
      category: category as VehicleCategory,
      tagline,
      description,
      price,
      heroImage,
      gallery,
      videoUrl: videoUrl || null,
      power: str("power"),
      torque: str("torque"),
      acceleration: str("acceleration"),
      topSpeed: str("topSpeed"),
      range: rangeValue || null,
      drivetrain: str("drivetrain"),
      seats,
      transmission: str("transmission"),
      featured,
      status: status as VehicleStatus,
      nameFa,
      taglineFa,
      descriptionFa,
      highlightsFa,
    },
  };
}
