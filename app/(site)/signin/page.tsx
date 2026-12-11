import type { Metadata } from "next";
import { AuthPage } from "@/components/site/pages/auth";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in to your Tigard Cars account to follow your test drives and enquiries.",
};

export default function Page() {
  return <AuthPage locale="en" mode="signin" />;
}
