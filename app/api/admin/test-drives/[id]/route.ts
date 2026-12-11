import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionAdmin } from "@/lib/auth";
import { canAccess } from "@/lib/constants";
import { TEST_DRIVE_STATUSES } from "@/lib/constants";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  if (!canAccess(admin.department, "test-drives")) {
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

  const raw = (typeof body === "object" && body !== null ? body : {}) as Record<
    string,
    unknown
  >;
  const status = typeof raw.status === "string" ? raw.status : "";

  if (!TEST_DRIVE_STATUSES.includes(status as (typeof TEST_DRIVE_STATUSES)[number])) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  const existing = await prisma.testDrive.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Test drive not found." }, { status: 404 });
  }

  const updated = await prisma.testDrive.update({
    where: { id },
    data: { status },
  });

  return NextResponse.json({ ok: true, id: updated.id, status: updated.status });
}
