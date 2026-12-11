import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { VideoBanner } from "@/components/site/video-banner";
import {
  HeroIntro,
  ImageReveal,
  Parallax,
  Reveal,
  StaggerContainer,
  StaggerItem,
  TextReveal,
} from "@/components/site/motion";
import { ArrowRightIcon } from "@/components/icons";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";

const HERITAGE_IMAGE = "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/9a4700171604.jpeg";
const CLAY_IMAGE = "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/0451a26696fc.jpg";

export function BrandPage({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);

  return (
    <>
      <section className="vignette grain media-dark relative flex min-h-[85vh] items-end overflow-hidden">
        <VideoBanner src="/videos/garage.mp4" poster={HERITAGE_IMAGE} />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/35 to-transparent rtl:bg-gradient-to-l" />
        <div className="container-x relative z-10 pb-16 pt-40 md:pb-24">
          <HeroIntro>
            <p className="micro-label">{dict.brand.heroLabel}</p>
            <TextReveal
              as="h1"
              text={dict.brand.heroTitle}
              delay={0.15}
              className="mt-5 max-w-3xl text-4xl font-light leading-[1.02] tracking-tight text-fg md:text-6xl rtl:text-3xl rtl:md:text-5xl"
            />
            <p className="mt-5 max-w-xl text-base leading-relaxed text-fg/70 md:text-lg">
              {dict.brand.heroSub}
            </p>
            <p className="mt-8 text-[11px] uppercase tracking-[0.25em] text-fg/40">
              {dict.brand.heritageCaption}
            </p>
          </HeroIntro>
        </div>
      </section>

      <section className="border-t border-line py-24 md:py-32">
        <div className="container-x grid gap-16 lg:grid-cols-[1fr_1.4fr] lg:gap-24">
          <Reveal>
            <p className="micro-label">{dict.brand.storyLabel}</p>
            <h2 className="mt-4 text-3xl font-light tracking-tight text-fg md:text-4xl rtl:text-2xl rtl:md:text-3xl">
              {dict.brand.storyTitle}
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="max-w-2xl space-y-6 text-base leading-relaxed text-fg/60">
              <p>{dict.brand.storyP1}</p>
              <p>{dict.brand.storyP2}</p>
              <p>{dict.brand.storyP3}</p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-line bg-panel py-16 md:py-20">
        <div className="container-x">
          <Reveal>
            <p className="micro-label">{dict.brand.milestonesLabel}</p>
          </Reveal>
          <StaggerContainer className="mt-10 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {dict.brand.timeline.map((entry) => (
              <StaggerItem key={entry.year}>
                <div className="border-l border-line pl-6 rtl:border-0 rtl:border-r rtl:pr-6 rtl:pl-0">
                  <p className="text-3xl font-light tracking-tight text-accent rtl:text-2xl">
                    {locale === "fa"
                      ? entry.year.replace(/[0-9]/g, (d) =>
                          "۰۱۲۳۴۵۶۷۸۹"[Number(d)]
                        )
                      : entry.year}
                  </p>
                  <p className="mt-3 text-sm font-medium text-fg">{entry.title}</p>
                  <p className="mt-2 text-sm leading-relaxed text-fg/55">{entry.text}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      <section className="border-t border-line py-24 md:py-32">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="order-2 lg:order-1">
            <Reveal>
              <p className="micro-label">{dict.brand.designLabel}</p>
              <h2 className="mt-4 text-3xl font-light tracking-tight text-fg md:text-4xl rtl:text-2xl rtl:md:text-3xl">
                {dict.brand.designTitle}
              </h2>
              <p className="mt-6 max-w-lg text-base leading-relaxed text-fg/60">
                {dict.brand.designP1}
              </p>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-fg/60">
                {dict.brand.designP2}
              </p>
            </Reveal>
          </div>
          <ImageReveal className="order-1 lg:order-2">
            <Parallax className="overflow-hidden border border-line">
              <img
                src={CLAY_IMAGE}
                alt={dict.brand.clayAlt}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
              />
            </Parallax>
          </ImageReveal>
        </div>
      </section>

      <section className="border-t border-line py-24 md:py-32">
        <div className="container-x">
          <Reveal>
            <div className="max-w-2xl">
              <p className="micro-label">{dict.brand.craftLabel}</p>
              <h2 className="mt-4 text-3xl font-light tracking-tight text-fg md:text-5xl rtl:text-2xl rtl:md:text-4xl">
                {dict.brand.craftTitle}
              </h2>
              <p className="mt-6 text-base leading-relaxed text-fg/60">
                {dict.brand.craftSub}
              </p>
            </div>
          </Reveal>
          <StaggerContainer className="mt-12 grid gap-5 md:grid-cols-3">
            {dict.brand.craft.map((image) => (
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
            <div className="border border-line bg-panel px-6 py-16 text-center md:py-20">
              <p className="micro-label">{dict.brand.ctaLabel}</p>
              <h2 className="mt-4 text-3xl font-light tracking-tight text-fg md:text-4xl rtl:text-2xl rtl:md:text-3xl">
                {dict.brand.ctaTitle}
              </h2>
              <Link
                href={localePath(locale, "/models")}
                className={buttonClass("solid", "md", "mt-8")}
              >
                {dict.brand.ctaButton}
                <ArrowRightIcon className="h-3.5 w-3.5 rtl:rotate-180" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
