import type { Metadata } from "next";
import { HomePage } from "@/components/site/pages/home";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "تیگارد کارز — خودروهای لوکس ایران",
  description:
    "نمایشگاه تیگارد کارز در خیابان ولیعصر تهران؛ فروش خودروهای لوکانو، فونیکس، هاوال، گک و کی‌ام‌سی با قیمت راهنما، تست درایو و خدمات پس از فروش.",
};

export default function Page() {
  return <HomePage locale="fa" />;
}
