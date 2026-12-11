import type { Metadata } from "next";
import { AccountPage } from "@/components/site/pages/account";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "حساب کاربری",
  description: "حساب کاربری شما در تیگارد کارز: تست درایوها و درخواست‌ها در یک‌جا.",
};

export default function Page() {
  return <AccountPage locale="fa" />;
}
