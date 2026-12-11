import type { Metadata } from "next";
import { ModelsPage } from "@/components/site/pages/models";

// The catalog is read live from the database.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Models",
  description:
    "The complete Tigard Cars lineup of seven models — Lucano, Fownix, Haval, GAC and KMC — with guide prices, availability and delivery terms.",
};

export default function Page() {
  return <ModelsPage locale="en" />;
}
