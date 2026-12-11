import { prisma } from "@/lib/prisma";
import { ModelsBrowser } from "@/components/site/models-browser";
import { VideoBanner } from "@/components/site/video-banner";
import { HeroIntro, Reveal, TextReveal } from "@/components/site/motion";
import type { ModelCardData } from "@/components/site/model-card";
import { getDictionary, type Locale } from "@/lib/i18n";
import { vehicleName, vehicleTagline } from "@/lib/vehicles";

const MODELS_BANNER_POSTER =
  "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/035ea6d27016.jpg";

export async function ModelsPage({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const vehicles = await prisma.vehicle.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ featured: "desc" }, { name: "asc" }],
  });

  const data: ModelCardData[] = vehicles.map((vehicle) => ({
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
    <div className="pt-28 md:pt-36">
      <section className="vignette grain media-dark relative overflow-hidden border-b border-line">
        <VideoBanner src="/videos/night-city.mp4" poster={MODELS_BANNER_POSTER} />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/55 to-ink/85" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/30 to-transparent rtl:bg-gradient-to-l" />
        <div className="container-x relative z-10 py-14 md:py-20">
          <HeroIntro>
            <p className="micro-label">{dict.models.label}</p>
            <TextReveal
              as="h1"
              text={dict.models.title}
              delay={0.15}
              className="mt-5 max-w-3xl text-4xl font-light leading-[1.02] tracking-tight text-fg md:text-6xl rtl:text-3xl rtl:md:text-5xl"
            />
            <p className="mt-5 max-w-xl text-base leading-relaxed text-fg/60">
              {dict.models.sub}
            </p>
          </HeroIntro>
        </div>
      </section>
      <Reveal className="container-x pb-24 pt-12 md:pb-32">
        <ModelsBrowser vehicles={data} locale={locale} />
      </Reveal>
    </div>
  );
}
