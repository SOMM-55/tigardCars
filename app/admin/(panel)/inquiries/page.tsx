import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { InquiriesList, type InquiryRow } from "@/components/admin/inquiries-list";

export const metadata: Metadata = {
  title: "Inquiries",
  description: "Manage Tigard Cars customer inquiries.",
};

export default async function AdminInquiriesPage() {
  const inquiries = await prisma.inquiry.findMany({
    orderBy: { createdAt: "desc" },
  });
  const rows: InquiryRow[] = inquiries.map((inquiry) => ({
    id: inquiry.id,
    fullName: inquiry.fullName,
    email: inquiry.email,
    subject: inquiry.subject,
    message: inquiry.message,
    status: inquiry.status,
    createdAt: inquiry.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Inquiries</h1>
        <p className="mt-1 text-sm text-fg/55">
          Customer messages from the contact form, newest first.
        </p>
      </div>
      <InquiriesList rows={rows} />
    </div>
  );
}
