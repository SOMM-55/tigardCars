import type { Metadata } from "next";
import { AuthPage } from "@/components/site/pages/auth";

export const metadata: Metadata = {
  title: "ورود",
  description: "ورود به حساب کاربری تیگارد کارز برای پیگیری تست درایوها و درخواست‌ها.",
};

export default function Page() {
  return <AuthPage locale="fa" mode="signin" />;
}
