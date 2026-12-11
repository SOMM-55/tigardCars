import type { Metadata } from "next";
import { PricesPage } from "@/components/site/pages/prices";

// The price list is read live from the database.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "قیمت‌ها",
  description:
    "قیمت راهنمای خودروهای تیگارد کارز به میلیارد تومان؛ لوکانو، فونیکس، هاوال، گک و کی‌ام‌سی، متناسب با بازار ایران بازبینی می‌شود.",
};

export default function Page() {
  return <PricesPage locale="fa" />;
}
