import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionAdmin } from "@/lib/auth";
import { canAccess } from "@/lib/constants";
import { parseVehiclePayload } from "@/lib/vehicle-payload";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: RouteContext) {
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

  const { id } = await params;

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

  const vehicle = await prisma.vehicle.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!vehicle) {
    return NextResponse.json({ error: "Model not found." }, { status: 404 });
  }

  const slugConflict = await prisma.vehicle.findFirst({
    where: { slug: data.slug, NOT: { id } },
    select: { id: true },
  });
  if (slugConflict) {
    return NextResponse.json(
      { error: "This slug is already in use by another model." },
      { status: 400 }
    );
  }

  const updated = await prisma.vehicle.update({
    where: { id },
    data: {
      ...data,
      gallery: JSON.stringify(data.gallery),
      highlightsFa: data.highlightsFa ? JSON.stringify(data.highlightsFa) : null,
    },
  });

  return NextResponse.json(
    { ok: true, id: updated.id, slug: updated.slug },
    { status: 200 }
  );
}

export async function DELETE(_request: Request, { params }: RouteContext) {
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

  const { id } = await params;

  const vehicle = await prisma.vehicle.findUnique({
    where: { id },
    select: { id: true, name: true },
  });
  if (!vehicle) {
    return NextResponse.json({ error: "Model not found." }, { status: 404 });
  }

  const bookings = await prisma.testDrive.count({ where: { vehicleId: id } });
  if (bookings > 0) {
    return NextResponse.json(
      {
        error: `This model has ${bookings} test drive booking${bookings === 1 ? "" : "s"} and cannot be deleted.`,
      },
      { status: 409 }
    );
  }

  await prisma.vehicle.delete({ where: { id } });

  return NextResponse.json({ ok: true }, { status: 200 });
}
