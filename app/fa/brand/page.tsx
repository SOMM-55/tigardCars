import type { Metadata } from "next";
import { BrandPage } from "@/components/site/pages/brand";

export const metadata: Metadata = {
  title: "درباره‌ی ما",
  description:
    "تیگارد کارز، نمایندگی متخصص خودروهای لوکس بازار ایران، فعال از سال ۱۳۹۳ در خیابان ولیعصر تهران.",
};

export default function Page() {
  return <BrandPage locale="fa" />;
}
