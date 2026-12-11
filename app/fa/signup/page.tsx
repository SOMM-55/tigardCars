import type { Metadata } from "next";
import { AuthPage } from "@/components/site/pages/auth";

export const metadata: Metadata = {
  title: "ثبت‌نام",
  description: "ایجاد حساب کاربری تیگارد کارز برای رزرو تست درایو و پیگیری درخواست‌ها.",
};

export default function Page() {
  return <AuthPage locale="fa" mode="signup" />;
}
