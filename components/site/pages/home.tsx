import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { buttonClass } from "@/components/ui/button";
import { ModelCard, categoryLabel, type ModelCardData } from "@/components/site/model-card";
import { VideoBanner } from "@/components/site/video-banner";
import {
  CountUp,
  HeroIntro,
  ImageReveal,
  Marquee,
  Parallax,
  Reveal,
  StaggerContainer,
  StaggerItem,
  TextReveal,
} from "@/components/site/motion";
import { ArrowRightIcon } from "@/components/icons";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";
import { formatPriceLocale } from "@/lib/utils";
import { vehicleName, vehicleTagline } from "@/lib/vehicles";

const HERO_IMAGE = "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/d6f47fa4b9bb.jpg";
const CLAY_IMAGE = "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/205ac7808264.jpg";
const HIGHWAY_POSTER = "/images/highway-sunset-poster.jpg";

export async function HomePage({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const [featured, lineup] = await Promise.all([
    prisma.vehicle.findMany({
      where: { AND: [{ status: "PUBLISHED" }, { featured: true }] },
      orderBy: { name: "asc" },
    }),
    prisma.vehicle.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const cards: ModelCardData[] = lineup.map((vehicle) => ({
    slug: vehicle.slug,
    name: vehicleName(vehicle, locale),
    category: vehicle.category,
    tagline: vehicleTagline(vehicle, locale),
    price: vehicle.price,
    heroImage: vehicle.heroImage,
    power: vehicle.power,
    acceleration: vehicle.acceleration,
  }));

  return (
    <>
      <section className="vignette grain media-dark relative flex min-h-[100svh] items-end overflow-hidden">
        <VideoBanner src="/videos/hero-spotlight.mp4" poster={HERO_IMAGE} />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/25" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/35 to-transparent rtl:bg-gradient-to-l" />
        <div className="container-x relative z-10 pb-24 pt-40 md:pb-32">
          <HeroIntro>
            <p className="micro-label">{dict.home.heroLabel}</p>
            <TextReveal
              as="h1"
              text={dict.home.heroTitle}
              delay={0.15}
              className="mt-6 max-w-4xl text-5xl font-light leading-[0.98] tracking-tight text-fg md:text-8xl rtl:text-4xl rtl:md:text-7xl"
            />
            <p className="mt-7 max-w-xl text-base leading-relaxed text-fg/70 md:text-lg">
              {dict.home.heroSub}
            </p>
            <div className="mt-12 flex flex-wrap items-center gap-4">
              <Link href={localePath(locale, "/models")} className={buttonClass("solid")}>
                {dict.home.heroCtaExplore}
              </Link>
              <Link href={localePath(locale, "/prices")} className={buttonClass("outline")}>
                {dict.home.heroCtaPrices}
              </Link>
              <Link
                href={localePath(locale, "/test-drive")}
                className="text-sm font-medium text-fg/70 underline decoration-fg/30 underline-offset-8 transition-colors hover:text-fg hover:decoration-fg/60"
              >
                {dict.home.heroCtaBook}
              </Link>
            </div>
          </HeroIntro>
        </div>
      </section>

      <Marquee className="border-y border-fg/[0.07] bg-ink py-6" duration={42}>
        {dict.home.marquee.map((item) => (
          <span key={item} className="flex items-center gap-10">
            <span className="whitespace-nowrap text-xs font-semibold uppercase tracking-[0.34em] text-fg/35">
              {item}
            </span>
            <span className="h-1 w-1 shrink-0 rotate-45 bg-accent/70" aria-hidden="true" />
          </span>
        ))}
      </Marquee>

      <section className="border-t border-line py-24 md:py-32">
        <div className="container-x">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="micro-label">{dict.home.collectionLabel}</p>
                <TextReveal
                  as="h2"
                  text={dict.home.collectionTitle}
                  className="mt-4 text-3xl font-light tracking-tight text-fg md:text-5xl rtl:text-2xl rtl:md:text-4xl"
                />
              </div>
              <Link
                href={localePath(locale, "/models")}
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-fg/60 transition-colors hover:text-accent"
              >
                {dict.home.viewAllModels}
                <ArrowRightIcon className="h-3.5 w-3.5 rtl:rotate-180" />
              </Link>
            </div>
          </Reveal>

          <StaggerContainer className="mt-12 grid gap-6 md:grid-cols-2">
            {featured.map((vehicle) => (
              <StaggerItem key={vehicle.id}>
                <Link
                  href={localePath(locale, `/models/${vehicle.slug}`)}
                  className="group relative block aspect-[4/3] overflow-hidden border border-line"
                >
                  <img
                    src={vehicle.heroImage}
                    alt={`${vehicle.name} — ${vehicleTagline(vehicle, locale)}`}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/40 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-accent">
                      {categoryLabel(vehicle.category, locale)}
                    </p>
                    <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <h3 className="text-2xl font-light tracking-wide text-fg md:text-3xl rtl:md:text-2xl">
                          {vehicleName(vehicle, locale)}
                        </h3>
                        <p className="mt-2 text-sm text-fg/60">
                          {vehicleTagline(vehicle, locale)}
                        </p>
                      </div>
                      <div className="flex items-center gap-5">
                        <p className="text-lg font-medium text-accent">
                          {formatPriceLocale(vehicle.price, locale)}
                        </p>
                        <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-fg/80 transition-colors group-hover:text-accent">
                          {dict.home.explore}
                          <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-300 rtl:rotate-180 group-hover:ltr:translate-x-1 group-hover:rtl:-translate-x-1" />
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      <section className="border-t border-line bg-panel py-16 md:py-20">
        <div className="container-x grid grid-cols-2 gap-10 md:grid-cols-4">
          {dict.home.stats.map((stat, index) => (
            <Reveal key={stat.label} delay={index * 0.08}>
              <div className="border-l border-line pl-6 rtl:border-0 rtl:border-r rtl:pr-6 rtl:pl-0">
                <p className="lux-text text-4xl font-light tracking-tight md:text-5xl rtl:text-3xl rtl:md:text-4xl">
                  <CountUp value={stat.value} suffix={stat.suffix} locale={locale} />
                </p>
                <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-fg/40">
                  {stat.label}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-t border-line py-24 md:py-32">
        <div className="container-x">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="micro-label">{dict.home.lineupLabel}</p>
                <TextReveal
                  as="h2"
                  text={dict.home.lineupTitle}
                  className="mt-4 text-3xl font-light tracking-tight text-fg md:text-5xl rtl:text-2xl rtl:md:text-4xl"
                />
              </div>
              <Link
                href={localePath(locale, "/models")}
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-fg/60 transition-colors hover:text-accent"
              >
                {dict.home.viewAllModels}
                <ArrowRightIcon className="h-3.5 w-3.5 rtl:rotate-180" />
              </Link>
            </div>
          </Reveal>

          <StaggerContainer className="no-scrollbar -mx-6 mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-2 lg:mx-0 lg:px-0">
            {cards.map((vehicle) => (
              <StaggerItem
                key={vehicle.slug}
                className="w-[300px] shrink-0 snap-start md:w-[400px]"
              >
                <ModelCard vehicle={vehicle} locale={locale} />
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      <section className="border-t border-line py-24 md:py-32">
        <div className="container-x">
          <Reveal>
            <div>
              <p className="micro-label">{dict.prices.label}</p>
              <TextReveal
                as="h2"
                text={dict.prices.homeTitle}
                className="mt-4 text-3xl font-light tracking-tight text-fg md:text-4xl rtl:text-2xl rtl:md:text-3xl"
              />
              <p className="mt-3 text-sm text-fg/40">{dict.prices.updated}</p>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="mt-12">
            <div className="grid gap-x-12 md:grid-cols-2">
              {lineup.map((vehicle) => (
                <div
                  key={vehicle.id}
                  className="flex items-baseline justify-between border-b border-line py-3"
                >
                  <p className="text-sm font-medium text-fg md:text-base">
                    {locale === "fa" ? vehicle.nameFa ?? vehicle.name : vehicle.name}
                  </p>
                  <p className="text-sm font-medium text-accent md:text-base">
                    {formatPriceLocale(vehicle.price, locale)}
                  </p>
                </div>
              ))}
            </div>
            <Link
              href={localePath(locale, "/prices")}
              className="mt-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-fg/60 transition-colors hover:text-accent"
            >
              {dict.prices.viewAll}
              <ArrowRightIcon className="h-3.5 w-3.5 rtl:rotate-180" />
            </Link>
            {/* Quiet link to the preserved standalone proforma page. */}
            <a
              href="/price.html"
              target="_blank"
              rel="noopener"
              className="mt-3 block text-sm text-fg/40 transition-colors hover:text-accent"
            >
              {dict.home.proformaLink}
            </a>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-line py-24 md:py-32">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <ImageReveal>
            <Parallax className="overflow-hidden border border-line">
              <img
                src={CLAY_IMAGE}
                alt={dict.brand.clayAlt}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
              />
            </Parallax>
          </ImageReveal>
          <Reveal>
            <p className="micro-label">{dict.home.designLabel}</p>
            <TextReveal
              as="h2"
              text={dict.home.designTitle}
              className="mt-4 text-3xl font-light tracking-tight text-fg md:text-5xl rtl:text-2xl rtl:md:text-4xl"
            />
            <p className="mt-6 max-w-lg text-base leading-relaxed text-fg/60">
              {dict.home.designP1}
            </p>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-fg/60">
              {dict.home.designP2}
            </p>
            <Link
              href={localePath(locale, "/brand")}
              className="mt-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-accent transition-colors hover:text-fg"
            >
              {dict.home.designCta}
              <ArrowRightIcon className="h-3.5 w-3.5 rtl:rotate-180" />
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-line py-24 md:py-32">
        <div className="container-x">
          <Reveal>
            <div className="max-w-2xl">
              <p className="micro-label">{dict.home.interiorsLabel}</p>
              <TextReveal
                as="h2"
                text={dict.home.interiorsTitle}
                className="mt-4 text-3xl font-light tracking-tight text-fg md:text-5xl rtl:text-2xl rtl:md:text-4xl"
              />
              <p className="mt-6 text-base leading-relaxed text-fg/60">
                {dict.home.interiorsSub}
              </p>
            </div>
          </Reveal>
          <StaggerContainer className="mt-12 grid gap-5 md:grid-cols-3">
            {dict.home.interiors.map((image) => (
              <StaggerItem key={image.src}>
                <figure className="group">
                  <div className="overflow-hidden border border-line">
                    <img
                      src={image.src}
                      alt={image.alt}
                      loading="lazy"
                      className="aspect-[3/4] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                  <figcaption className="mt-4 text-[11px] uppercase tracking-[0.25em] text-fg/40">
                    {image.caption}
                  </figcaption>
                </figure>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      <section className="pb-24 pt-4 md:pb-32">
        <div className="container-x">
          <Reveal>
            <div className="media-dark relative overflow-hidden border border-line">
              <VideoBanner src="/videos/highway-sunset.mp4" poster={HIGHWAY_POSTER} />
              <div className="absolute inset-0 bg-ink/60" />
              <div className="relative px-6 py-16 text-center md:py-24">
                <p className="micro-label">{dict.home.ctaLabel}</p>
                <TextReveal
                  as="h2"
                  text={dict.home.ctaTitle}
                  className="mt-4 text-3xl font-light tracking-tight text-fg md:text-5xl rtl:text-2xl rtl:md:text-4xl"
                />
                <p className="mx-auto mt-6 max-w-md text-base leading-relaxed text-fg/60">
                  {dict.home.ctaSub}
                </p>
                <Link
                  href={localePath(locale, "/test-drive")}
                  className={buttonClass("solid", "md", "mt-10")}
                >
                  {dict.home.ctaButton}
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
