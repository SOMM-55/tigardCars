import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const [
    publishedModels,
    totalModels,
    pendingTestDrives,
    totalTestDrives,
    newInquiries,
    recentTestDrives,
    recentInquiries,
  ] = await Promise.all([
    prisma.vehicle.count({ where: { status: "PUBLISHED" } }),
    prisma.vehicle.count(),
    prisma.testDrive.count({ where: { status: "PENDING" } }),
    prisma.testDrive.count(),
    prisma.inquiry.count({ where: { status: "NEW" } }),
    prisma.testDrive.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { vehicle: { select: { name: true } } },
    }),
    prisma.inquiry.findMany({ take: 5, orderBy: { createdAt: "desc" } }),
  ]);

  return NextResponse.json({
    kpis: {
      publishedModels,
      totalModels,
      pendingTestDrives,
      totalTestDrives,
      newInquiries,
    },
    recentTestDrives: recentTestDrives.map((drive) => ({
      id: drive.id,
      fullName: drive.fullName,
      email: drive.email,
      vehicle: drive.vehicle.name,
      preferredDate: drive.preferredDate,
      preferredTime: drive.preferredTime,
      status: drive.status,
      createdAt: drive.createdAt.toISOString(),
    })),
    recentInquiries: recentInquiries.map((inquiry) => ({
      id: inquiry.id,
      fullName: inquiry.fullName,
      email: inquiry.email,
      subject: inquiry.subject,
      status: inquiry.status,
      createdAt: inquiry.createdAt.toISOString(),
    })),
  });
}
