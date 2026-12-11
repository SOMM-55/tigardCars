import type { Metadata } from "next";
import { BrandPage } from "@/components/site/pages/brand";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Tigard Cars is a specialist dealership for the premium cars of the Iranian market, operating from Valiasr Street, Tehran, since 2014.",
};

export default function Page() {
  return <BrandPage locale="en" />;
}
