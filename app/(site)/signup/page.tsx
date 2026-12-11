import type { Metadata } from "next";
import { AuthPage } from "@/components/site/pages/auth";

export const metadata: Metadata = {
  title: "Sign Up",
  description:
    "Create a Tigard Cars account for bookings, enquiries and updates from the showroom.",
};

export default function Page() {
  return <AuthPage locale="en" mode="signup" />;
}
