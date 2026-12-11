import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionAdmin } from "@/lib/auth";
import { canAccess } from "@/lib/constants";
import { formatDateUTC } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Customers",
  description: "Registered customer accounts for Tigard Cars.",
};

export default async function AdminUsersPage() {
  const admin = await getSessionAdmin();
  if (!admin) redirect("/admin/login");
  if (!canAccess(admin.department, "users")) redirect("/admin");

  const users = await prisma.user.findMany({ orderBy: { createdAt: "desc" } });
  const rows = await Promise.all(
    users.map(async (user) => {
      const [driveCount, inquiryCount] = await Promise.all([
        prisma.testDrive.count({ where: { email: user.email } }),
        prisma.inquiry.count({ where: { email: user.email } }),
      ]);
      return { ...user, driveCount, inquiryCount };
    })
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Customers</h1>
        <p className="mt-1 text-sm text-fg/55">
          {users.length} registered account{users.length === 1 ? "" : "s"} from the
          public sign-up.
        </p>
      </div>
      <div className="overflow-hidden rounded-lg border border-line bg-raised">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-wider text-fg/55">
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="px-5 py-3 font-semibold">Phone</th>
                <th className="px-5 py-3 font-semibold">Test drives</th>
                <th className="px-5 py-3 font-semibold">Inquiries</th>
                <th className="px-5 py-3 font-semibold">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((row) => (
                <tr key={row.id} className="hover:bg-fg/[0.04]">
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-fg">{row.name}</p>
                    <p className="text-xs text-fg/55">{row.email}</p>
                  </td>
                  <td dir="ltr" className="px-5 py-3.5 text-fg/75">
                    {row.phone ?? "—"}
                  </td>
                  <td className="px-5 py-3.5 text-fg/75">{row.driveCount}</td>
                  <td className="px-5 py-3.5 text-fg/75">{row.inquiryCount}</td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-fg/55">
                    {formatDateUTC(row.createdAt.toISOString())}
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-fg/55">
                    No customer accounts yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
