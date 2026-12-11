import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { FaDocumentLang } from "@/components/site/fa-document";
import { ScrollProgress } from "@/components/site/motion";
import { SmoothScroll } from "@/components/site/smooth-scroll";

// The footer renders the live model list from the database, so the Farsi
// site shell must never be statically prerendered.
export const dynamic = "force-dynamic";

export default function FaSiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div dir="rtl" lang="fa" className="font-fa flex min-h-screen flex-col">
      <FaDocumentLang />
      <SmoothScroll />
      <ScrollProgress />
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter locale="fa" />
    </div>
  );
}
