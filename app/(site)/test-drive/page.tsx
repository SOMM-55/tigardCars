import type { Metadata } from "next";
import { TestDrivePage } from "@/components/site/pages/test-drive";

// The vehicle selector is read live from the database.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Test Drive",
  description:
    "Book a ninety-minute test drive with a Tigard Cars product specialist, leaving from the Valiasr showroom in Tehran.",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ vehicle?: string }>;
}) {
  const { vehicle } = await searchParams;
  return <TestDrivePage locale="en" vehicle={vehicle} />;
}
