import type { Metadata } from "next";
import { ContactPage } from "@/components/site/pages/contact";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact the Tigard Cars showroom on Valiasr Street, Tehran; sales, financing and service enquiries are answered within one business day.",
};

export default function Page() {
  return <ContactPage locale="en" />;
}
