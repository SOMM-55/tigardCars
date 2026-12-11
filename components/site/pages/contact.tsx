import { ContactForm } from "@/components/site/contact-form";
import { HeroIntro, Reveal } from "@/components/site/motion";
import { getDictionary, type Locale } from "@/lib/i18n";

const CONTACT_LINES = {
  hq: ["Tigard Cars Showroom", "Valiasr Street, Abbas Abad", "Tehran, Iran"],
  phone: ["+98 21 8877 4400"],
  email: ["info@tigardcars.com"],
} as const;

export function ContactPage({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);

  const entries = [
    { label: dict.contact.hqLabel, lines: CONTACT_LINES.hq },
    { label: dict.contact.phoneLabel, lines: CONTACT_LINES.phone },
    { label: dict.contact.emailLabel, lines: CONTACT_LINES.email },
    { label: dict.contact.hoursLabel, lines: dict.contact.hoursLines },
  ];

  return (
    <div className="pt-28 md:pt-36">
      <section className="container-x grid gap-12 pb-24 md:pb-32 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
        <HeroIntro>
          <p className="micro-label">{dict.contact.label}</p>
          <h1 className="mt-5 text-4xl font-light leading-[1.05] tracking-tight text-fg md:text-5xl rtl:text-3xl rtl:md:text-4xl">
            {dict.contact.title}
          </h1>
          <p className="mt-6 max-w-md text-base leading-relaxed text-fg/60">
            {dict.contact.sub}
          </p>
          <dl className="mt-12 space-y-8">
            {entries.map((entry) => (
              <div
                key={entry.label}
                className="border-l border-line pl-6 rtl:border-0 rtl:border-r rtl:pr-6 rtl:pl-0"
              >
                <dt className="text-[11px] font-semibold uppercase tracking-[0.25em] text-accent">
                  {entry.label}
                </dt>
                <dd className="mt-2 space-y-1 text-sm leading-relaxed text-fg/60">
                  {entry.lines.map((line) => (
                    <p
                      key={line}
                      dir={
                        /[A-Za-z0-9]/.test(line) && !/[\u0600-\u06FF]/.test(line)
                          ? "ltr"
                          : undefined
                      }
                      className="rtl:text-right"
                    >
                      {line}
                    </p>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </HeroIntro>
        <Reveal delay={0.15}>
          <div className="border border-line bg-panel p-6 md:p-8">
            <ContactForm locale={locale} />
          </div>
        </Reveal>
      </section>
    </div>
  );
}
