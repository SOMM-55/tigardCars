import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionAdmin } from "@/lib/auth";
import { canAccess, DEAL_STAGES } from "@/lib/constants";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  if (!canAccess(admin.department, "deals")) {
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
  const stage = typeof raw.stage === "string" ? raw.stage : "";

  if (!DEAL_STAGES.includes(stage as (typeof DEAL_STAGES)[number])) {
    return NextResponse.json({ error: "Invalid stage." }, { status: 400 });
  }

  const existing = await prisma.deal.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Deal not found." }, { status: 404 });
  }

  const updated = await prisma.deal.update({
    where: { id },
    data: { stage },
  });

  return NextResponse.json({ ok: true, id: updated.id, stage: updated.stage });
}
