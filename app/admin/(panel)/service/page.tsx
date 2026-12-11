import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionAdmin } from "@/lib/auth";
import { canAccess } from "@/lib/constants";
import { ServiceTable, type ServiceTicketRow } from "@/components/admin/service-table";

export const metadata: Metadata = {
  title: "Service Tickets",
  description: "Service cartable: the workshop queue for Tigard Cars.",
};

export default async function AdminServicePage() {
  const admin = await getSessionAdmin();
  if (!admin) redirect("/admin/login");
  if (!canAccess(admin.department, "service")) redirect("/admin");

  const tickets = await prisma.serviceTicket.findMany({
    orderBy: { createdAt: "desc" },
  });
  const rows: ServiceTicketRow[] = tickets.map((ticket) => ({
    id: ticket.id,
    customerName: ticket.customerName,
    customerPhone: ticket.customerPhone,
    vehicleName: ticket.vehicleName,
    plate: ticket.plate ?? "",
    serviceType: ticket.serviceType,
    description: ticket.description,
    scheduledFor: ticket.scheduledFor ?? "",
    status: ticket.status,
    createdAt: ticket.createdAt.toISOString(),
  }));
  const open = tickets.filter((ticket) =>
    ["NEW", "IN_PROGRESS", "AWAITING_PARTS"].includes(ticket.status)
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Service cartable</h1>
        <p className="mt-1 text-sm text-fg/55">
          {tickets.length} ticket{tickets.length === 1 ? "" : "s"} · {open} open in the
          workshop queue. Change a status inline to update it.
        </p>
      </div>
      <ServiceTable rows={rows} />
    </div>
  );
}
