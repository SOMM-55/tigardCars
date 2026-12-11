import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
  const subject = str("subject");
  const message = str("message");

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
  if (subject.length < 2 || subject.length > 160) {
    return NextResponse.json(
      { error: "Please provide a subject." },
      { status: 400 }
    );
  }
  if (message.length < 10 || message.length > 4000) {
    return NextResponse.json(
      { error: "Please write a message of at least 10 characters." },
      { status: 400 }
    );
  }

  const inquiry = await prisma.inquiry.create({
    data: { fullName, email, subject, message, status: "NEW" },
  });

  return NextResponse.json({ ok: true, id: inquiry.id }, { status: 201 });
}
