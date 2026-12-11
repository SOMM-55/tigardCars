import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ModelDetailPage } from "@/components/site/pages/model-detail";

// Model data is read live from the database.
export const dynamic = "force-dynamic";

async function getVehicle(slug: string) {
  const vehicle = await prisma.vehicle.findUnique({ where: { slug } });
  if (!vehicle || vehicle.status !== "PUBLISHED") return null;
  return vehicle;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const vehicle = await getVehicle(slug);
  if (!vehicle) return { title: "Model Not Found" };
  return {
    title: vehicle.name,
    description: `${vehicle.name} — ${vehicle.tagline} ${vehicle.description.slice(0, 140)}`,
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const vehicle = await getVehicle(slug);
  if (!vehicle) notFound();
  return <ModelDetailPage locale="en" slug={slug} />;
}
