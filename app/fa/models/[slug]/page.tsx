import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ModelDetailPage } from "@/components/site/pages/model-detail";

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
  if (!vehicle) return { title: "مدل یافت نشد" };
  const name = vehicle.nameFa ?? vehicle.name;
  return {
    title: name,
    description: `${name} — ${vehicle.taglineFa ?? vehicle.tagline}`,
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const vehicle = await getVehicle(slug);
  if (!vehicle) notFound();
  return <ModelDetailPage locale="fa" slug={slug} />;
}
