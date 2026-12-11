import { prisma } from "@/lib/prisma";
import { TestDriveForm } from "@/components/site/test-drive-form";
import { HeroIntro, Reveal } from "@/components/site/motion";
import { getDictionary, type Locale } from "@/lib/i18n";

export async function TestDrivePage({
  locale,
  vehicle,
}: {
  locale: Locale;
  vehicle?: string;
}) {
  const dict = getDictionary(locale);
  const vehicles = await prisma.vehicle.findMany({
    where: { status: "PUBLISHED" },
    select: { slug: true, name: true },
    orderBy: { name: "asc" },
  });
  const initialSlug = vehicles.some((option) => option.slug === vehicle)
    ? vehicle
    : undefined;

  return (
    <div className="pt-28 md:pt-36">
      <section className="container-x grid gap-12 pb-24 md:pb-32 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
        <HeroIntro>
          <p className="micro-label">{dict.testDrive.label}</p>
          <h1 className="mt-5 text-4xl font-light leading-[1.05] tracking-tight text-fg md:text-5xl rtl:text-3xl rtl:md:text-4xl">
            {dict.testDrive.title}
          </h1>
          <p className="mt-6 max-w-md text-base leading-relaxed text-fg/60">
            {dict.testDrive.sub}
          </p>
          <ul className="mt-10 space-y-6">
            {dict.testDrive.steps.map((step, index) => (
              <li key={step} className="flex gap-5 rtl:flex-row-reverse">
                <span className="text-sm font-medium text-accent">
                  {(index + 1).toLocaleString(locale === "fa" ? "fa-IR" : "en-US", {
                    minimumIntegerDigits: 2,
                    useGrouping: false,
                  })}
                </span>
                <p className="text-sm leading-relaxed text-fg/70">{step}</p>
              </li>
            ))}
          </ul>
        </HeroIntro>
        <Reveal delay={0.15}>
          <div className="border border-line bg-panel p-6 md:p-8">
            <TestDriveForm vehicles={vehicles} initialSlug={initialSlug} locale={locale} />
          </div>
        </Reveal>
      </section>
    </div>
  );
}
