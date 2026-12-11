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
              className="display-xl mt-6 max-w-3xl text-fg"
            />
            <p className="lede mt-6">{dict.brand.heroSub}</p>
            <p className="note-text mt-8">{dict.brand.heritageCaption}</p>
          </HeroIntro>
        </div>
      </section>

      <section className="section border-t border-line">
        <div className="container-x grid gap-16 lg:grid-cols-[1fr_1.4fr] lg:gap-24">
          <Reveal>
            <p className="micro-label">{dict.brand.storyLabel}</p>
            <TextReveal
              as="h2"
              text={dict.brand.storyTitle}
              className="display-2 mt-5 text-fg"
            />
          </Reveal>
          <Reveal delay={0.1}>
            <div className="max-w-2xl space-y-6">
              <p className="body-text">{dict.brand.storyP1}</p>
              <p className="body-text">{dict.brand.storyP2}</p>
              <p className="body-text">{dict.brand.storyP3}</p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section-sm border-t border-line bg-panel">
        <div className="container-x">
          <Reveal>
            <p className="micro-label">{dict.brand.milestonesLabel}</p>
          </Reveal>
          <StaggerContainer className="mt-10 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {dict.brand.timeline.map((entry) => (
              <StaggerItem key={entry.year}>
                <div className="border-l border-line pl-6 rtl:border-0 rtl:border-r rtl:pr-6 rtl:pl-0">
                  <p className="year-figure">
                    {locale === "fa"
                      ? entry.year.replace(/[0-9]/g, (d) =>
                          "۰۱۲۳۴۵۶۷۸۹"[Number(d)]
                        )
                      : entry.year}
                  </p>
                  <p className="mt-3 text-sm font-medium text-fg">{entry.title}</p>
                  <p className="body-text mt-2">{entry.text}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      <section className="section border-t border-line">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="order-2 lg:order-1">
            <Reveal>
              <p className="micro-label">{dict.brand.designLabel}</p>
              <TextReveal
                as="h2"
                text={dict.brand.designTitle}
                className="display-2 mt-5 text-fg"
              />
              <p className="body-text mt-6">{dict.brand.designP1}</p>
              <p className="body-text mt-4">{dict.brand.designP2}</p>
            </Reveal>
          </div>
          <ImageReveal className="order-1 lg:order-2">
            <Parallax className="card overflow-hidden">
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

      <section className="section border-t border-line">
        <div className="container-x">
          <Reveal>
            <div className="section-head">
              <p className="micro-label">{dict.brand.craftLabel}</p>
              <TextReveal
                as="h2"
                text={dict.brand.craftTitle}
                className="display-2 mt-5 text-fg"
              />
              <p className="lede mt-5">{dict.brand.craftSub}</p>
            </div>
          </Reveal>
          <StaggerContainer className="grid gap-6 md:grid-cols-3">
            {dict.brand.craft.map((image) => (
              <StaggerItem key={image.src}>
                <figure className="group">
                  <div className="card overflow-hidden">
                    <img
                      src={image.src}
                      alt={image.alt}
                      loading="lazy"
                      className="aspect-[3/4] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                  <figcaption className="figure-caption">
                    {image.caption}
                  </figcaption>
                </figure>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      <section className="section-sm">
        <div className="container-x">
          <Reveal>
            <div className="card px-6 py-16 text-center md:py-20">
              <p className="micro-label">{dict.brand.ctaLabel}</p>
              <TextReveal
                as="h2"
                text={dict.brand.ctaTitle}
                className="display-2 mt-5 text-fg"
              />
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
