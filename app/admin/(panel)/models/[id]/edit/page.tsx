import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ModelForm, type ModelFormValues } from "@/components/admin/model-form";
import { parseGallery } from "@/lib/utils";
import { parseHighlightsFa } from "@/lib/vehicles";

export const metadata: Metadata = {
  title: "Edit Model",
  description: "Edit a Tigard Cars vehicle.",
};

export default async function AdminEditModelPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const vehicle = await prisma.vehicle.findUnique({ where: { id } });
  if (!vehicle) notFound();

  const initial: ModelFormValues = {
    name: vehicle.name,
    slug: vehicle.slug,
    category: vehicle.category,
    tagline: vehicle.tagline,
    description: vehicle.description,
    price: String(vehicle.price),
    heroImage: vehicle.heroImage,
    gallery: parseGallery(vehicle.gallery).join("\n"),
    videoUrl: vehicle.videoUrl ?? "",
    power: vehicle.power,
    torque: vehicle.torque,
    acceleration: vehicle.acceleration,
    topSpeed: vehicle.topSpeed,
    range: vehicle.range ?? "",
    drivetrain: vehicle.drivetrain,
    seats: String(vehicle.seats),
    transmission: vehicle.transmission,
    featured: vehicle.featured,
    status: vehicle.status,
    nameFa: vehicle.nameFa ?? "",
    taglineFa: vehicle.taglineFa ?? "",
    descriptionFa: vehicle.descriptionFa ?? "",
    highlightsFa: parseHighlightsFa(vehicle).join("\n"),
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Edit model</h1>
        <p className="mt-1 text-sm text-fg/55">
          {vehicle.name} · /{vehicle.slug}
        </p>
      </div>
      <ModelForm initial={initial} vehicleId={vehicle.id} />
    </div>
  );
}
