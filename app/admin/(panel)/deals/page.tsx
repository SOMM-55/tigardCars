import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionAdmin } from "@/lib/auth";
import { canAccess } from "@/lib/constants";
import { DealsTable, type DealRow } from "@/components/admin/deals-table";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Deals",
  description: "Finance cartable: the sales pipeline for Tigard Cars.",
};

export default async function AdminDealsPage() {
  const admin = await getSessionAdmin();
  if (!admin) redirect("/admin/login");
  if (!canAccess(admin.department, "deals")) redirect("/admin");

  const deals = await prisma.deal.findMany({
    orderBy: { createdAt: "desc" },
    include: { vehicle: { select: { name: true } } },
  });
  const rows: DealRow[] = deals.map((deal) => ({
    id: deal.id,
    customerName: deal.customerName,
    customerPhone: deal.customerPhone,
    vehicle: deal.vehicle.name,
    amount: deal.amount,
    stage: deal.stage,
    note: deal.note ?? "",
    createdAt: deal.createdAt.toISOString(),
  }));
  const pipeline = deals
    .filter((deal) => ["PENDING", "APPROVED", "CONTRACT"].includes(deal.stage))
    .reduce((sum, deal) => sum + deal.amount, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Finance cartable</h1>
        <p className="mt-1 text-sm text-fg/55">
          {deals.length} deal{deals.length === 1 ? "" : "s"} in the pipeline · open
          value {formatPrice(pipeline)}. Advance a stage inline to update it.
        </p>
      </div>
      <DealsTable rows={rows} />
    </div>
  );
}
