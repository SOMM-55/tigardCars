import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { HeroIntro, Reveal, TextReveal } from "@/components/site/motion";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";
import { formatPriceLocale } from "@/lib/utils";

// The price list is read live from the database, ordered by class then price.
export async function PricesPage({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const vehicles = await prisma.vehicle.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ category: "asc" }, { price: "asc" }],
  });

  return (
    <div className="page-top">
      <section className="container-x section-sm">
        <HeroIntro>
          <p className="micro-label">{dict.prices.label}</p>
          <TextReveal
            as="h1"
            text={dict.prices.title}
            delay={0.15}
            className="display-2 mt-6 max-w-3xl text-fg"
          />
          <p className="lede mt-5">{dict.prices.sub}</p>
          <p className="note-text mt-4">{dict.prices.updated}</p>
        </HeroIntro>

        <Reveal className="mt-14" delay={0.1}>
          <div className="border-t border-line">
            <div className="hidden border-b border-line py-3 md:grid md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-8">
              <div className="flex items-baseline gap-4">
                <span className="spec-term">{dict.prices.colModel}</span>
                <span className="spec-term">{dict.prices.colCategory}</span>
              </div>
              <p className="spec-term flex md:justify-end">{dict.prices.colPrice}</p>
            </div>
            {vehicles.map((vehicle) => {
              const name = locale === "fa" ? vehicle.nameFa ?? vehicle.name : vehicle.name;
              const tagline =
                locale === "fa" ? vehicle.taglineFa ?? vehicle.tagline : vehicle.tagline;
              const categoryLabel =
                dict.categories[
                  vehicle.category as keyof typeof dict.categories
                ] ?? vehicle.category;
              const modelHref = localePath(locale, `/models/${vehicle.slug}`);
              return (
                <div key={vehicle.id} className="border-b border-line py-5 md:py-6">
                  <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-8">
                    <div>
                      <Link
                        href={modelHref}
                        className="text-lg font-medium tracking-wide text-fg transition-colors hover:text-accent"
                      >
                        {name}
                      </Link>
                      <p className="mt-1.5 text-sm leading-relaxed text-fg/50">
                        {tagline}
                      </p>
                      <p className="mt-2.5 spec-term">{categoryLabel}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 md:justify-end">
                      <p className="text-xl font-medium text-accent rtl:text-lg">
                        {formatPriceLocale(vehicle.price, locale)}
                      </p>
                      <div className="flex items-center gap-5">
                        <Link
                          href={modelHref}
                          className="link-caps"
                        >
                          {dict.prices.details}
                        </Link>
                        <Link
                          href={localePath(locale, `/test-drive?vehicle=${vehicle.slug}`)}
                          className="link-caps"
                        >
                          {dict.prices.book}
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Reveal>

        <p className="note-text mt-8 max-w-3xl">{dict.prices.note}</p>
      </section>
    </div>
  );
}
