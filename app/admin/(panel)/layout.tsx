import { redirect } from "next/navigation";
import { getSessionAdmin } from "@/lib/auth";
import { AdminChrome } from "@/components/admin/chrome";

export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getSessionAdmin();
  if (!admin) redirect("/admin/login");

  return (
    <div className="min-h-screen bg-ink text-fg">
      <AdminChrome name={admin.name} department={admin.department} />
      <div className="lg:pl-64">
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
