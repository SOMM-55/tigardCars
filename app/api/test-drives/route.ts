import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export async function POST(request: Request) {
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
  const str = (key: string) =>
    typeof raw[key] === "string" ? (raw[key] as string).trim() : "";

  const fullName = str("fullName");
  const email = str("email");
  const phone = str("phone");
  const vehicleId = str("vehicleId");
  const preferredDate = str("preferredDate");
  const preferredTime = str("preferredTime");
  const messageRaw = str("message");

  if (fullName.length < 2 || fullName.length > 120) {
    return NextResponse.json(
      { error: "Please provide your full name." },
      { status: 400 }
    );
  }
  if (!EMAIL_PATTERN.test(email)) {
    return NextResponse.json(
      { error: "Please provide a valid email address." },
      { status: 400 }
    );
  }
  if (phone.replace(/\D/g, "").length < 7 || phone.length > 40) {
    return NextResponse.json(
      { error: "Please provide a valid phone number." },
      { status: 400 }
    );
  }
  if (!vehicleId) {
    return NextResponse.json({ error: "Please select a model." }, { status: 400 });
  }
  if (!DATE_PATTERN.test(preferredDate)) {
    return NextResponse.json(
      { error: "Please provide a preferred date (YYYY-MM-DD)." },
      { status: 400 }
    );
  }
  if (!preferredTime || preferredTime.length > 40) {
    return NextResponse.json(
      { error: "Please provide a preferred time." },
      { status: 400 }
    );
  }

  const vehicle = await prisma.vehicle.findFirst({
    where: { OR: [{ id: vehicleId }, { slug: vehicleId }], status: "PUBLISHED" },
    select: { id: true },
  });
  if (!vehicle) {
    return NextResponse.json(
      { error: "The selected model is not available for a test drive." },
      { status: 400 }
    );
  }

  const testDrive = await prisma.testDrive.create({
    data: {
      fullName,
      email,
      phone,
      vehicleId: vehicle.id,
      preferredDate,
      preferredTime,
      message: messageRaw || null,
      status: "PENDING",
    },
  });

  return NextResponse.json({ ok: true, id: testDrive.id }, { status: 201 });
}
