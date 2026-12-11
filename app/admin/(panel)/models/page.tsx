import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ModelsTable, type AdminVehicleRow } from "@/components/admin/models-table";
import { buttonClass } from "@/components/ui/button";
import { PlusIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "Models",
  description: "Manage the Tigard Cars vehicle catalog.",
};

export default async function AdminModelsPage() {
  const vehicles = await prisma.vehicle.findMany({
    orderBy: { updatedAt: "desc" },
  });
  const rows: AdminVehicleRow[] = vehicles.map((vehicle) => ({
    id: vehicle.id,
    name: vehicle.name,
    slug: vehicle.slug,
    category: vehicle.category,
    price: vehicle.price,
    heroImage: vehicle.heroImage,
    status: vehicle.status,
    featured: vehicle.featured,
    updatedAt: vehicle.updatedAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Models</h1>
          <p className="mt-1 text-sm text-fg/55">
            {vehicles.length} vehicle{vehicles.length === 1 ? "" : "s"} in the catalog.
          </p>
        </div>
        <Link href="/admin/models/new" className={buttonClass("solid-light")}>
          <PlusIcon className="h-4 w-4" />
          New model
        </Link>
      </div>
      <ModelsTable rows={rows} />
    </div>
  );
}
