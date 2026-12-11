import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionAdmin } from "@/lib/auth";
import { canAccess } from "@/lib/constants";
import {
  CampaignsTable,
  type CampaignRow,
} from "@/components/admin/campaigns-table";
import { Badge, statusTone } from "@/components/ui/badge";
import { formatDateUTC, formatPrice } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Campaigns",
  description: "Marketing cartable: campaign performance for Tigard Cars.",
};

export default async function AdminMarketingPage() {
  const admin = await getSessionAdmin();
  if (!admin) redirect("/admin/login");
  if (!canAccess(admin.department, "marketing")) redirect("/admin");

  const [campaigns, recentInquiries] = await Promise.all([
    prisma.campaign.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.inquiry.findMany({ take: 6, orderBy: { createdAt: "desc" } }),
  ]);
  const rows: CampaignRow[] = campaigns.map((campaign) => ({
    id: campaign.id,
    name: campaign.name,
    channel: campaign.channel,
    budget: campaign.budget,
    impressions: campaign.impressions,
    clicks: campaign.clicks,
    leads: campaign.leads,
    status: campaign.status,
    createdAt: campaign.createdAt.toISOString(),
  }));
  const totalBudget = campaigns.reduce((sum, item) => sum + item.budget, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Marketing cartable</h1>
        <p className="mt-1 text-sm text-fg/55">
          {campaigns.length} campaign{campaigns.length === 1 ? "" : "s"} · total budget{" "}
          {formatPrice(totalBudget)}. Toggle a status inline to update it.
        </p>
      </div>
      <CampaignsTable rows={rows} />

      <div className="overflow-hidden rounded-lg border border-line bg-raised">
        <div className="border-b border-line px-5 py-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-fg/55">
            Recent inquiries (leads)
          </h2>
        </div>
        <ul className="divide-y divide-line">
          {recentInquiries.map((inquiry) => (
            <li key={inquiry.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <div>
                <p className="font-medium text-fg">{inquiry.fullName}</p>
                <p className="mt-1 text-sm text-fg/65">{inquiry.subject}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-fg/45">
                  {formatDateUTC(inquiry.createdAt.toISOString())}
                </span>
                <Badge tone={statusTone(inquiry.status)}>{inquiry.status}</Badge>
              </div>
            </li>
          ))}
          {recentInquiries.length === 0 && (
            <li className="px-5 py-10 text-center text-sm text-fg/55">
              No inquiries yet.
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
