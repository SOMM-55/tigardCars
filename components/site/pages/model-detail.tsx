import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { buttonClass } from "@/components/ui/button";
import { VideoBanner } from "@/components/site/video-banner";
import { HeroIntro, Reveal, StaggerContainer, StaggerItem, TextReveal } from "@/components/site/motion";
import { ArrowLeftIcon } from "@/components/icons";
import { categoryLabel } from "@/components/site/model-card";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";
import { formatPriceLocale, formatSpecFa, parseGallery } from "@/lib/utils";
import { getHighlightsLocale, vehicleDescription, vehicleName, vehicleTagline } from "@/lib/vehicles";

export async function ModelDetailPage({
  locale,
  slug,
}: {
  locale: Locale;
  slug: string;
}) {
  const dict = getDictionary(locale);
  const vehicle = await prisma.vehicle.findUnique({ where: { slug } });
  if (!vehicle || vehicle.status !== "PUBLISHED") notFound();

  const gallery = parseGallery(vehicle.gallery);
  const highlights = getHighlightsLocale(vehicle, locale);
  const label = categoryLabel(vehicle.category, locale);
  const name = vehicleName(vehicle, locale);
  const spec = (value: string) => (locale === "fa" ? formatSpecFa(value) : value);

  const specs: Array<[string, string]> = [
    [dict.detail.specPower, spec(vehicle.power)],
    [dict.detail.specTorque, spec(vehicle.torque)],
    [dict.detail.specAcceleration, spec(vehicle.acceleration)],
    [dict.detail.specTopSpeed, spec(vehicle.topSpeed)],
  ];
  if (vehicle.range) specs.push([dict.detail.specRange, spec(vehicle.range)]);
  specs.push(
    [dict.detail.specDrivetrain, spec(vehicle.drivetrain)],
    [dict.detail.specSeats, locale === "fa" ? new Intl.NumberFormat("fa-IR").format(vehicle.seats) : `${vehicle.seats}`],
    [dict.detail.specTransmission, spec(vehicle.transmission)]
  );

  return (
    <>
      <section className="vignette grain media-dark relative flex min-h-[70vh] items-end overflow-hidden md:min-h-[80vh]">
        <img
          src={vehicle.heroImage}
          alt={`${name} — Tigard ${label}`}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-ink/25" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/30 to-transparent rtl:bg-gradient-to-l" />
        <div className="container-x relative z-10 pb-14 pt-36 md:pb-20">
          <HeroIntro>
            <Link
              href={localePath(locale, "/models")}
              className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-fg/70 transition-colors hover:text-fg"
            >
              <ArrowLeftIcon className="h-3.5 w-3.5 rtl:rotate-180" />
              {dict.detail.backToAllModels}
            </Link>
            <p className="micro-label mt-8">{label}</p>
            <TextReveal
              as="h1"
              text={name}
              delay={0.15}
              className="mt-4 max-w-4xl text-4xl font-light leading-[1.02] tracking-tight text-fg md:text-6xl rtl:text-3xl rtl:md:text-5xl"
            />
            <p className="mt-4 text-lg text-fg/60 md:text-xl">
              {vehicleTagline(vehicle, locale)}
            </p>
          </HeroIntro>
        </div>
      </section>

      <section className="border-b border-line bg-panel">
        <div className="container-x flex flex-col gap-6 py-8 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.25em] text-fg/40">
              {dict.detail.from}
            </p>
            <p className="mt-1 text-3xl font-light text-fg rtl:text-2xl">
              {formatPriceLocale(vehicle.price, locale)}
            </p>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-fg/40">
              {dict.detail.priceGuideNote}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href={localePath(locale, `/test-drive?vehicle=${vehicle.slug}`)}
              className={buttonClass("solid")}
            >
              {dict.detail.bookTestDrive}
            </Link>
            <Link href={localePath(locale, "/contact")} className={buttonClass("outline")}>
              {dict.detail.requestInformation}
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-24">
        <div className="container-x max-w-3xl">
          <Reveal>
            <p className="micro-label">{dict.detail.storyLabel}</p>
            <p className="mt-6 text-lg leading-relaxed text-fg/70 md:leading-8">
              {vehicleDescription(vehicle, locale)}
            </p>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-line py-20 md:py-24">
        <div className="container-x grid gap-16 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <p className="micro-label">{dict.detail.highlightsLabel}</p>
            <ul className="mt-8 space-y-6">
              {highlights.map((point) => (
                <li key={point} className="flex gap-5 rtl:flex-row-reverse">
                  <span className="mt-3 h-px w-8 shrink-0 bg-accent" />
                  <p className="text-base leading-relaxed text-fg/80">{point}</p>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="micro-label">{dict.detail.specsLabel}</p>
            <dl className="mt-8 divide-y divide-line border-y border-line">
              {specs.map(([labelText, value]) => (
                <div
                  key={labelText}
                  className="flex items-center justify-between gap-6 py-4"
                >
                  <dt className="text-xs uppercase tracking-[0.2em] text-fg/40">
                    {labelText}
                  </dt>
                  <dd className="text-start text-sm font-medium text-fg">{value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {gallery.length > 0 && (
        <section className="border-t border-line py-20 md:py-24">
          <div className="container-x">
            <Reveal>
              <p className="micro-label">{dict.detail.galleryLabel}</p>
            </Reveal>
            <StaggerContainer className="mt-8 grid gap-5 sm:grid-cols-2">
              <StaggerItem className="overflow-hidden border border-line sm:col-span-2">
                <img
                  src={vehicle.heroImage}
                  alt={`${name} ${dict.detail.galleryHeroAlt}`}
                  loading="lazy"
                  className="aspect-[21/9] w-full object-cover"
                />
              </StaggerItem>
              {gallery.map((src, index) => (
                <StaggerItem key={src} className="overflow-hidden border border-line">
                  <img
                    src={src}
                    alt={`${name} ${dict.detail.galleryImageAlt} ${index + 1}`}
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                  />
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>
      )}

      <section className="pb-24 md:pb-32">
        <div className="container-x">
          <Reveal>
            <div className="media-dark relative overflow-hidden border border-line">
              <VideoBanner src={vehicle.videoUrl ?? "/videos/engine.mp4"} poster="/images/engine-poster.jpg" />
              <div className="absolute inset-0 bg-ink/65" />
              <div className="relative px-6 py-14 text-center md:py-16">
                <p className="micro-label">{dict.detail.ctaLabel}</p>
                <h2 className="mt-4 text-3xl font-light tracking-tight text-fg md:text-4xl rtl:text-2xl rtl:md:text-3xl">
                  {dict.detail.ctaTitle} {name} {dict.detail.ctaTitleSuffix}
                </h2>
                <Link
                  href={localePath(locale, `/test-drive?vehicle=${vehicle.slug}`)}
                  className={buttonClass("solid", "md", "mt-8")}
                >
                  {dict.detail.bookTestDrive}
                </Link>
              </div>
            </div>
          </Reveal>
          <div className="mt-10 text-center">
            <Link
              href={localePath(locale, "/models")}
              className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-fg/70 transition-colors hover:text-fg"
            >
              <ArrowLeftIcon className="h-3.5 w-3.5 rtl:rotate-180" />
              {dict.detail.backToLineup}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
