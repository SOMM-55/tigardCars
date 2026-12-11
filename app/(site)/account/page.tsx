import type { Metadata } from "next";
import { AccountPage } from "@/components/site/pages/account";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Account",
  description:
    "Your Tigard Cars account: test-drive bookings and enquiries in one place.",
};

export default function Page() {
  return <AccountPage locale="en" />;
}
