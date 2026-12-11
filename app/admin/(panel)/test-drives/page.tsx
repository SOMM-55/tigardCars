import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import {
  TestDrivesTable,
  type TestDriveRow,
} from "@/components/admin/test-drives-table";

export const metadata: Metadata = {
  title: "Test Drives",
  description: "Manage Tigard Cars test drive bookings.",
};

export default async function AdminTestDrivesPage() {
  const drives = await prisma.testDrive.findMany({
    orderBy: { createdAt: "desc" },
    include: { vehicle: { select: { name: true } } },
  });
  const rows: TestDriveRow[] = drives.map((drive) => ({
    id: drive.id,
    fullName: drive.fullName,
    email: drive.email,
    phone: drive.phone,
    vehicle: drive.vehicle.name,
    preferredDate: drive.preferredDate,
    preferredTime: drive.preferredTime,
    message: drive.message ?? "",
    status: drive.status,
    createdAt: drive.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Test drives</h1>
        <p className="mt-1 text-sm text-fg/55">
          All bookings, newest first. Change a status inline to update it.
        </p>
      </div>
      <TestDrivesTable rows={rows} />
    </div>
  );
}
