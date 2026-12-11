import type { Metadata } from "next";
import { HomePage } from "@/components/site/pages/home";

// Featured models and the lineup are read live from the database.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  description:
    "Tigard Cars gathers the Lucano, Fownix, Haval, GAC and KMC lineups in one showroom on Valiasr Street, Tehran, with verified specifications, guide prices and a pre-delivery inspection on every car.",
};

export default function Page() {
  return <HomePage locale="en" />;
}
