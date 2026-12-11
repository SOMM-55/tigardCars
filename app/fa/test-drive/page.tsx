import type { Metadata } from "next";
import { TestDrivePage } from "@/components/site/pages/test-drive";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "تست درایو",
  description:
    "رزرو تست درایو نود دقیقه‌ای همراه با کارشناس محصول تیگارد کارز؛ حرکت از نمایشگاه ولیعصر تهران.",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ vehicle?: string }>;
}) {
  const { vehicle } = await searchParams;
  return <TestDrivePage locale="fa" vehicle={vehicle} />;
}
