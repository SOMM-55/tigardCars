export const VEHICLE_CATEGORIES = [
  "SUV",
  "CROSSOVER",
  "SEDAN",
  "HYBRID",
] as const;

export type VehicleCategory = (typeof VEHICLE_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<VehicleCategory, string> = {
  SUV: "SUV",
  CROSSOVER: "Crossover",
  SEDAN: "Sedan",
  HYBRID: "Hybrid",
};

export const VEHICLE_STATUSES = ["DRAFT", "PUBLISHED"] as const;
export type VehicleStatus = (typeof VEHICLE_STATUSES)[number];
export const TEST_DRIVE_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
] as const;
export const INQUIRY_STATUSES = ["NEW", "READ"] as const;
export const REVIEW_STATUSES = ["PASS", "ISSUES"] as const;
export const TIME_SLOTS = ["Morning", "Afternoon", "Evening"] as const;

// ---------------------------------------------------------------------------
// Departments and cartables (کارتابل). Every department signs into the same
// admin console but sees its own queue of work.
// ---------------------------------------------------------------------------

export const ADMIN_DEPARTMENTS = [
  "MANAGEMENT",
  "SALES",
  "FINANCE",
  "SERVICE",
  "MARKETING",
] as const;
export type AdminDepartment = (typeof ADMIN_DEPARTMENTS)[number];

export const DEPARTMENT_LABELS: Record<AdminDepartment, string> = {
  MANAGEMENT: "Management",
  SALES: "Sales",
  FINANCE: "Finance",
  SERVICE: "Service",
  MARKETING: "Marketing",
};

export const PANEL_SECTIONS = [
  "dashboard",
  "catalog",
  "test-drives",
  "inquiries",
  "deals",
  "service",
  "marketing",
  "reviews",
  "users",
] as const;
export type PanelSection = (typeof PANEL_SECTIONS)[number];

export const SECTION_ACCESS: Record<AdminDepartment, readonly PanelSection[]> = {
  MANAGEMENT: [
    "dashboard",
    "catalog",
    "test-drives",
    "inquiries",
    "deals",
    "service",
    "marketing",
    "reviews",
    "users",
  ],
  SALES: ["dashboard", "test-drives", "inquiries"],
  FINANCE: ["dashboard", "deals"],
  SERVICE: ["dashboard", "service"],
  MARKETING: ["dashboard", "marketing", "inquiries"],
};

/** Whether an admin from `department` may open `section` of the panel. */
export function canAccess(department: string, section: string): boolean {
  const allowed = SECTION_ACCESS[department as AdminDepartment];
  if (!allowed) return false;
  return (allowed as readonly string[]).includes(section);
}

export const DEAL_STAGES = [
  "PENDING",
  "APPROVED",
  "CONTRACT",
  "DELIVERED",
  "CANCELLED",
] as const;
export type DealStage = (typeof DEAL_STAGES)[number];

export const SERVICE_STATUSES = [
  "NEW",
  "IN_PROGRESS",
  "AWAITING_PARTS",
  "COMPLETED",
  "CANCELLED",
] as const;
export type ServiceStatus = (typeof SERVICE_STATUSES)[number];

export const SERVICE_TYPES = [
  "MAINTENANCE",
  "REPAIR",
  "WARRANTY",
  "INSPECTION",
] as const;
export type ServiceType = (typeof SERVICE_TYPES)[number];

export const CAMPAIGN_STATUSES = ["ACTIVE", "PAUSED", "ENDED"] as const;
export type CampaignStatus = (typeof CAMPAIGN_STATUSES)[number];
