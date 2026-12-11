import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionAdmin } from "@/lib/auth";
import { LoginForm } from "@/components/admin/login-form";
import { ThemeToggle } from "@/components/theme-toggle";

export const metadata: Metadata = {
  title: "Admin Login",
  description: "Tigard Cars administration access.",
};

export default async function AdminLoginPage() {
  const admin = await getSessionAdmin();
  if (admin) redirect("/admin");

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-4 py-12">
      <div className="fixed right-4 top-4 md:right-8 md:top-8">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <p className="text-xl font-semibold tracking-[0.42em] text-fg">TIGARD</p>
          <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-accent">
            Cars · Admin Access
          </p>
        </div>
        <div className="border border-line bg-panel p-6 md:p-8">
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
