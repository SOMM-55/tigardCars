import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionAdmin } from "@/lib/auth";
import { canAccess } from "@/lib/constants";
import { parseVehiclePayload } from "@/lib/vehicle-payload";

export async function POST(request: Request) {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  if (!canAccess(admin.department, "catalog")) {
    return NextResponse.json(
      { error: "Forbidden for your department." },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { data, error } = parseVehiclePayload(body);
  if (!data || error) {
    return NextResponse.json({ error }, { status: 400 });
  }

  const existing = await prisma.vehicle.findUnique({
    where: { slug: data.slug },
    select: { id: true },
  });
  if (existing) {
    return NextResponse.json(
      { error: "This slug is already in use by another model." },
      { status: 400 }
    );
  }

  const vehicle = await prisma.vehicle.create({
    data: {
      ...data,
      gallery: JSON.stringify(data.gallery),
      highlightsFa: data.highlightsFa ? JSON.stringify(data.highlightsFa) : null,
    },
  });

  return NextResponse.json(
    { ok: true, id: vehicle.id, slug: vehicle.slug },
    { status: 201 }
  );
}
