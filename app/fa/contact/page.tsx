import type { Metadata } from "next";
import { ContactPage } from "@/components/site/pages/contact";

export const metadata: Metadata = {
  title: "تماس",
  description:
    "ارتباط با نمایشگاه تیگارد کارز در خیابان ولیعصر تهران؛ پاسخگویی فروش، تسهیلات و خدمات حداکثر تا یک روز کاری.",
};

export default function Page() {
  return <ContactPage locale="fa" />;
}
