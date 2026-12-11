import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";

export async function SiteFooter({ locale = "en" }: { locale?: Locale }) {
  const dict = getDictionary(locale);
  const models = await prisma.vehicle.findMany({
    where: { status: "PUBLISHED" },
    select: { name: true, nameFa: true, slug: true },
    orderBy: { name: "asc" },
  });

  return (
    <footer className="border-t border-line bg-ink">
      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4 lg:py-20">
        <div>
          <p className="latin text-base font-semibold tracking-[0.42em] text-fg">TIGARD</p>
          <p className="latin mt-1 text-[10px] font-semibold uppercase tracking-[0.3em] text-accent">
            Cars
          </p>
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-fg/50">
            {dict.footer.about}
          </p>
        </div>

        <nav aria-label={dict.footer.modelsAria}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-fg/40">
            {dict.footer.modelsLabel}
          </p>
          <ul className="mt-5 space-y-3">
            {models.map((model) => (
              <li key={model.slug}>
                <Link
                  href={localePath(locale, `/models/${model.slug}`)}
                  className="text-sm text-fg/60 transition-colors hover:text-fg"
                >
                  {locale === "fa" && model.nameFa ? model.nameFa : model.name}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href={localePath(locale, "/models")}
                className="text-sm text-accent transition-colors hover:text-fg"
              >
                {dict.footer.allModels}
              </Link>
            </li>
            <li>
              <Link
                href={localePath(locale, "/prices")}
                className="text-sm text-accent transition-colors hover:text-fg"
              >
                {dict.footer.priceList}
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label={dict.footer.companyAria}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-fg/40">
            {dict.footer.companyLabel}
          </p>
          <ul className="mt-5 space-y-3">
            <li>
              <Link
                href={localePath(locale, "/brand")}
                className="text-sm text-fg/60 transition-colors hover:text-fg"
              >
                {dict.footer.ourStory}
              </Link>
            </li>
            <li>
              <Link
                href={localePath(locale, "/test-drive")}
                className="text-sm text-fg/60 transition-colors hover:text-fg"
              >
                {dict.footer.bookTestDrive}
              </Link>
            </li>
            <li>
              <Link
                href={localePath(locale, "/contact")}
                className="text-sm text-fg/60 transition-colors hover:text-fg"
              >
                {dict.footer.contact}
              </Link>
            </li>
            <li>
              <Link
                href={localePath(locale, "/account")}
                className="text-sm text-fg/60 transition-colors hover:text-fg"
              >
                {dict.footer.account}
              </Link>
            </li>
            <li>
              {/* Static preserved page outside the app routes: plain anchor. */}
              <a
                href="/price.html"
                target="_blank"
                rel="noopener"
                className="text-sm text-fg/60 transition-colors hover:text-fg"
              >
                {dict.footer.proforma}
              </a>
            </li>
          </ul>
        </nav>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-fg/40">
            {dict.footer.hqLabel}
          </p>
          <address className="mt-5 space-y-3 text-sm not-italic leading-relaxed text-fg/60">
            {/* Latin postal address and contact details: kept LTR for
                correctness, visually aligned to the start edge in RTL. */}
            <p dir="ltr" className="rtl:text-right">
              Tigard Cars Showroom
              <br />
              Valiasr Street, Abbas Abad
              <br />
              Tehran, Iran
            </p>
            <p dir="ltr" className="rtl:text-right">+98 21 8877 4400</p>
            <p dir="ltr" className="rtl:text-right">info@tigardcars.com</p>
          </address>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-6 text-xs text-fg/40 sm:flex-row">
          <p>{dict.footer.rights}</p>
          <p>{dict.footer.demo}</p>
        </div>
      </div>
    </footer>
  );
}
