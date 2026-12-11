import type { Metadata } from "next";
import { ModelsPage } from "@/components/site/pages/models";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "مدل‌ها",
  description:
    "سبد کامل مدل‌های تیگارد کارز؛ لوکانو، فونیکس، هاوال، گک و کی‌ام‌سی با قیمت راهنما، وضعیت موجودی و شرایط تحویل.",
};

export default function Page() {
  return <ModelsPage locale="fa" />;
}
