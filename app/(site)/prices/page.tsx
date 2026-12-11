import type { Metadata } from "next";
import { PricesPage } from "@/components/site/pages/prices";

// The price list is read live from the database.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Prices",
  description:
    "Guide prices in billions of toman for the Tigard Cars lineup in Tehran — Lucano, Fownix, Haval, GAC and KMC — reviewed with the market and confirmed at the showroom.",
};

export default function Page() {
  return <PricesPage locale="en" />;
}
