import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionAdmin, timingSafeCompare } from "@/lib/auth";
import { REVIEW_STATUSES } from "@/lib/constants";

export async function GET() {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const logs = await prisma.reviewLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({
    logs: logs.map((log) => ({
      id: log.id,
      source: log.source,
      summary: log.summary,
      findings: log.findings,
      improvements: log.improvements,
      status: log.status,
      createdAt: log.createdAt.toISOString(),
    })),
  });
}

export async function POST(request: Request) {
  const providedKey = request.headers.get("x-review-key");
  const expectedKey = process.env.REVIEW_KEY;

  if (!expectedKey || !providedKey || !timingSafeCompare(providedKey, expectedKey)) {
    return NextResponse.json({ error: "Invalid review key." }, { status: 401 });
  }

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

  const source = str("source");
  const summary = str("summary");
  const findings = str("findings");
  const improvements = str("improvements");
  const status = str("status");

  if (source.length < 1 || source.length > 120) {
    return NextResponse.json(
      { error: "source is required (max 120 characters)." },
      { status: 400 }
    );
  }
  if (summary.length < 1 || summary.length > 500) {
    return NextResponse.json(
      { error: "summary is required (max 500 characters)." },
      { status: 400 }
    );
  }
  if (!REVIEW_STATUSES.includes(status as (typeof REVIEW_STATUSES)[number])) {
    return NextResponse.json(
      { error: "status must be PASS or ISSUES." },
      { status: 400 }
    );
  }
  if (findings.length > 8000 || improvements.length > 8000) {
    return NextResponse.json(
      { error: "findings and improvements are limited to 8000 characters." },
      { status: 400 }
    );
  }

  const log = await prisma.reviewLog.create({
    data: {
      source,
      summary,
      findings: findings || null,
      improvements: improvements || null,
      status,
    },
  });

  return NextResponse.json({ ok: true, id: log.id }, { status: 201 });
}
