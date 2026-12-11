import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSessionAdmin } from "@/lib/auth";
import { canAccess, DEPARTMENT_LABELS } from "@/lib/constants";
import { Badge, statusTone } from "@/components/ui/badge";
import { formatDateUTC, formatPrice } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Tigard Cars operations overview.",
};

function KpiGrid({ kpis }: { kpis: Array<{ label: string; value: string }> }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {kpis.map((kpi) => (
        <div key={kpi.label} className="rounded-lg border border-line bg-raised p-5">
          <p className="text-3xl font-semibold tracking-tight text-fg">{kpi.value}</p>
          <p className="mt-2 text-sm text-fg/55">{kpi.label}</p>
        </div>
      ))}
    </div>
  );
}

function SectionCard({
  title,
  href,
  children,
}: {
  title: string;
  href: string;
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-raised">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-fg/55">
          {title}
        </h2>
        <Link
          href={href}
          className="text-sm font-medium text-fg/55 transition-colors hover:text-fg"
        >
          View all
        </Link>
      </div>
      {children}
    </div>
  );
}

export default async function AdminDashboardPage() {
  const admin = await getSessionAdmin();
  const department = admin?.department ?? "MANAGEMENT";
  const deptLabel =
    DEPARTMENT_LABELS[department as keyof typeof DEPARTMENT_LABELS] ?? department;

  const [pendingDrives, totalDrives, newInquiries] = await Promise.all([
    prisma.testDrive.count({ where: { status: "PENDING" } }),
    prisma.testDrive.count(),
    prisma.inquiry.count({ where: { status: "NEW" } }),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-fg/55">
            {deptLabel} cartable — operations overview for Tigard Cars.
          </p>
        </div>
      </div>

      {department === "SALES" && <SalesCartable pendingDrives={pendingDrives} totalDrives={totalDrives} newInquiries={newInquiries} />}
      {department === "FINANCE" && <FinanceCartable />}
      {department === "SERVICE" && <ServiceCartable />}
      {department === "MARKETING" && <MarketingCartable />}
      {(department === "MANAGEMENT" || !canAccess(department, "dashboard")) && (
        <ManagementCartable
          pendingDrives={pendingDrives}
          totalDrives={totalDrives}
          newInquiries={newInquiries}
        />
      )}
    </div>
  );
}

async function SalesCartable({
  pendingDrives,
  totalDrives,
  newInquiries,
}: {
  pendingDrives: number;
  totalDrives: number;
  newInquiries: number;
}) {
  const [recentDrives, recentInquiries] = await Promise.all([
    prisma.testDrive.findMany({
      take: 6,
      orderBy: { createdAt: "desc" },
      include: { vehicle: { select: { name: true } } },
    }),
    prisma.inquiry.findMany({ take: 6, orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <>
      <KpiGrid
        kpis={[
          { label: "Pending test drives", value: String(pendingDrives) },
          { label: "Total test drives", value: String(totalDrives) },
          { label: "New inquiries", value: String(newInquiries) },
        ]}
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SectionCard title="Recent test drives" href="/admin/test-drives">
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-line text-left text-xs uppercase tracking-wider text-fg/55">
                    <th className="px-5 py-3 font-semibold">Customer</th>
                    <th className="px-5 py-3 font-semibold">Vehicle</th>
                    <th className="px-5 py-3 font-semibold">Preferred</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {recentDrives.map((drive) => (
                    <tr key={drive.id} className="hover:bg-fg/[0.04]">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-fg">{drive.fullName}</p>
                        <p className="text-xs text-fg/55">{drive.email}</p>
                      </td>
                      <td className="px-5 py-3.5 text-fg/75">{drive.vehicle.name}</td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-fg/75">
                        {formatDateUTC(drive.preferredDate)} · {drive.preferredTime}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone={statusTone(drive.status)}>{drive.status}</Badge>
                      </td>
                    </tr>
                  ))}
                  {recentDrives.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-5 py-10 text-center text-fg/55">
                        No test drives yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </div>
        <SectionCard title="Recent inquiries" href="/admin/inquiries">
          <ul className="divide-y divide-line">
            {recentInquiries.map((inquiry) => (
              <li key={inquiry.id} className="px-5 py-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-fg">{inquiry.fullName}</p>
                  <Badge tone={statusTone(inquiry.status)}>{inquiry.status}</Badge>
                </div>
                <p className="mt-1 truncate text-sm text-fg/65">{inquiry.subject}</p>
                <p className="mt-1 text-xs text-fg/45">
                  {formatDateUTC(inquiry.createdAt.toISOString())}
                </p>
              </li>
            ))}
            {recentInquiries.length === 0 && (
              <li className="px-5 py-10 text-center text-sm text-fg/55">
                No inquiries yet.
              </li>
            )}
          </ul>
        </SectionCard>
      </div>
    </>
  );
}

async function FinanceCartable() {
  const [deals, openCount, pipeline] = await Promise.all([
    prisma.deal.findMany({
      take: 8,
      orderBy: { createdAt: "desc" },
      include: { vehicle: { select: { name: true } } },
    }),
    prisma.deal.count({ where: { stage: { in: ["PENDING", "APPROVED", "CONTRACT"] } } }),
    prisma.deal.aggregate({
      _sum: { amount: true },
      where: { stage: { in: ["PENDING", "APPROVED", "CONTRACT"] } },
    }),
  ]);

  return (
    <>
      <KpiGrid
        kpis={[
          { label: "Open deals", value: String(openCount) },
          { label: "Pipeline value", value: formatPrice(pipeline._sum.amount ?? 0) },
          { label: "Deals tracked", value: String(deals.length) },
        ]}
      />
      <SectionCard title="Recent deals" href="/admin/deals">
        <ul className="divide-y divide-line">
          {deals.map((deal) => (
            <li
              key={deal.id}
              className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
            >
              <div>
                <p className="font-medium text-fg">{deal.customerName}</p>
                <p className="text-sm text-fg/55">{deal.vehicle.name}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-fg/75">
                  {formatPrice(deal.amount)}
                </span>
                <Badge tone={statusTone(deal.stage)}>{deal.stage}</Badge>
              </div>
            </li>
          ))}
          {deals.length === 0 && (
            <li className="px-5 py-10 text-center text-sm text-fg/55">
              No deals yet.
            </li>
          )}
        </ul>
      </SectionCard>
    </>
  );
}

async function ServiceCartable() {
  const [tickets, open, inProgress, awaitingParts] = await Promise.all([
    prisma.serviceTicket.findMany({ take: 8, orderBy: { createdAt: "desc" } }),
    prisma.serviceTicket.count({ where: { status: { in: ["NEW", "IN_PROGRESS", "AWAITING_PARTS"] } } }),
    prisma.serviceTicket.count({ where: { status: "IN_PROGRESS" } }),
    prisma.serviceTicket.count({ where: { status: "AWAITING_PARTS" } }),
  ]);

  return (
    <>
      <KpiGrid
        kpis={[
          { label: "Open tickets", value: String(open) },
          { label: "In progress", value: String(inProgress) },
          { label: "Awaiting parts", value: String(awaitingParts) },
          { label: "Tickets tracked", value: String(tickets.length) },
        ]}
      />
      <SectionCard title="Recent service tickets" href="/admin/service">
        <ul className="divide-y divide-line">
          {tickets.map((ticket) => (
            <li
              key={ticket.id}
              className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
            >
              <div>
                <p className="font-medium text-fg">{ticket.customerName}</p>
                <p className="text-sm text-fg/55">
                  {ticket.vehicleName}
                  {ticket.plate ? ` · ${ticket.plate}` : ""} · {ticket.serviceType}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-fg/45">
                  {formatDateUTC(ticket.createdAt.toISOString())}
                </span>
                <Badge tone={statusTone(ticket.status)}>{ticket.status}</Badge>
              </div>
            </li>
          ))}
          {tickets.length === 0 && (
            <li className="px-5 py-10 text-center text-sm text-fg/55">
              No service tickets yet.
            </li>
          )}
        </ul>
      </SectionCard>
    </>
  );
}

async function MarketingCartable() {
  const [campaigns, activeCount, budget, leads] = await Promise.all([
    prisma.campaign.findMany({ take: 8, orderBy: { createdAt: "desc" } }),
    prisma.campaign.count({ where: { status: "ACTIVE" } }),
    prisma.campaign.aggregate({ _sum: { budget: true } }),
    prisma.campaign.aggregate({ _sum: { leads: true } }),
  ]);

  return (
    <>
      <KpiGrid
        kpis={[
          { label: "Active campaigns", value: String(activeCount) },
          { label: "Total budget", value: formatPrice(budget._sum.budget ?? 0) },
          { label: "Leads captured", value: String(leads._sum.leads ?? 0) },
          { label: "Campaigns", value: String(campaigns.length) },
        ]}
      />
      <SectionCard title="Campaigns" href="/admin/marketing">
        <ul className="divide-y divide-line">
          {campaigns.map((campaign) => (
            <li
              key={campaign.id}
              className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
            >
              <div>
                <p className="font-medium text-fg">{campaign.name}</p>
                <p className="text-sm text-fg/55">
                  {campaign.channel} · {formatPrice(campaign.budget)} ·{" "}
                  {campaign.leads} leads
                </p>
              </div>
              <Badge tone={statusTone(campaign.status)}>{campaign.status}</Badge>
            </li>
          ))}
          {campaigns.length === 0 && (
            <li className="px-5 py-10 text-center text-sm text-fg/55">
              No campaigns yet.
            </li>
          )}
        </ul>
      </SectionCard>
    </>
  );
}

async function ManagementCartable({
  pendingDrives,
  totalDrives,
  newInquiries,
}: {
  pendingDrives: number;
  totalDrives: number;
  newInquiries: number;
}) {
  const [publishedCount, openDeals, pipeline, openTickets, activeCampaigns, recentDrives, recentInquiries] =
    await Promise.all([
      prisma.vehicle.count({ where: { status: "PUBLISHED" } }),
      prisma.deal.count({ where: { stage: { in: ["PENDING", "APPROVED", "CONTRACT"] } } }),
      prisma.deal.aggregate({
        _sum: { amount: true },
        where: { stage: { in: ["PENDING", "APPROVED", "CONTRACT"] } },
      }),
      prisma.serviceTicket.count({
        where: { status: { in: ["NEW", "IN_PROGRESS", "AWAITING_PARTS"] } },
      }),
      prisma.campaign.count({ where: { status: "ACTIVE" } }),
      prisma.testDrive.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: { vehicle: { select: { name: true } } },
      }),
      prisma.inquiry.findMany({ take: 5, orderBy: { createdAt: "desc" } }),
    ]);

  const departments = [
    {
      href: "/admin/test-drives",
      title: "Sales",
      lines: [`${pendingDrives} pending test drives`, `${newInquiries} new inquiries`],
    },
    {
      href: "/admin/deals",
      title: "Finance",
      lines: [`${openDeals} open deals`, `${formatPrice(pipeline._sum.amount ?? 0)} pipeline`],
    },
    {
      href: "/admin/service",
      title: "Service",
      lines: [`${openTickets} open tickets`, "Workshop queue"],
    },
    {
      href: "/admin/marketing",
      title: "Marketing",
      lines: [`${activeCampaigns} active campaigns`, "Leads and spend"],
    },
  ];

  return (
    <>
      <KpiGrid
        kpis={[
          { label: "Published models", value: String(publishedCount) },
          { label: "Pending test drives", value: String(pendingDrives) },
          { label: "New inquiries", value: String(newInquiries) },
          { label: "Open deals", value: String(openDeals) },
          { label: "Open service tickets", value: String(openTickets) },
        ]}
      />

      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-fg/55">
          Department cartables
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {departments.map((dept) => (
            <Link
              key={dept.href}
              href={dept.href}
              className="rounded-lg border border-line bg-raised p-5 transition-colors hover:border-fg/40"
            >
              <p className="text-lg font-semibold tracking-tight text-fg">
                {dept.title}
              </p>
              {dept.lines.map((line) => (
                <p key={line} className="mt-1.5 text-sm text-fg/55">
                  {line}
                </p>
              ))}
            </Link>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SectionCard title="Recent test drives" href="/admin/test-drives">
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-line text-left text-xs uppercase tracking-wider text-fg/55">
                    <th className="px-5 py-3 font-semibold">Customer</th>
                    <th className="px-5 py-3 font-semibold">Vehicle</th>
                    <th className="px-5 py-3 font-semibold">Preferred</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {recentDrives.map((drive) => (
                    <tr key={drive.id} className="hover:bg-fg/[0.04]">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-fg">{drive.fullName}</p>
                        <p className="text-xs text-fg/55">{drive.email}</p>
                      </td>
                      <td className="px-5 py-3.5 text-fg/75">{drive.vehicle.name}</td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-fg/75">
                        {formatDateUTC(drive.preferredDate)} · {drive.preferredTime}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone={statusTone(drive.status)}>{drive.status}</Badge>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-fg/55">
                        {formatDateUTC(drive.createdAt.toISOString())}
                      </td>
                    </tr>
                  ))}
                  {recentDrives.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-5 py-10 text-center text-fg/55">
                        No test drives yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </div>
        <SectionCard title="Recent inquiries" href="/admin/inquiries">
          <ul className="divide-y divide-line">
            {recentInquiries.map((inquiry) => (
              <li key={inquiry.id} className="px-5 py-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-fg">{inquiry.fullName}</p>
                  <Badge tone={statusTone(inquiry.status)}>{inquiry.status}</Badge>
                </div>
                <p className="mt-1 truncate text-sm text-fg/65">{inquiry.subject}</p>
                <p className="mt-1 text-xs text-fg/45">
                  {formatDateUTC(inquiry.createdAt.toISOString())}
                </p>
              </li>
            ))}
            {recentInquiries.length === 0 && (
              <li className="px-5 py-10 text-center text-sm text-fg/55">
                No inquiries yet.
              </li>
            )}
          </ul>
        </SectionCard>
      </div>
    </>
  );
}
