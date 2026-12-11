import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { Badge, statusTone } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { LogoutButton } from "@/components/site/auth-forms";
import { HeroIntro, Reveal } from "@/components/site/motion";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";
import { formatDateLocale } from "@/lib/utils";

export async function AccountPage({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const user = await getSessionUser();
  if (!user) redirect(localePath(locale, "/signin"));

  const [drives, inquiries] = await Promise.all([
    prisma.testDrive.findMany({
      where: { email: user.email },
      orderBy: { createdAt: "desc" },
      include: { vehicle: { select: { name: true, nameFa: true, slug: true } } },
    }),
    prisma.inquiry.findMany({
      where: { email: user.email },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const statusLabel = (status: string) => {
    const labels = dict.account.statusLabels as Record<string, string>;
    return labels[status] ?? status;
  };
  const formatTime = (slot: string) => {
    const slots = dict.timeSlots as Record<string, string>;
    return slots[slot] ?? slot;
  };
  const vehicleLabel = (vehicle: { name: string; nameFa: string | null }) =>
    locale === "fa" ? vehicle.nameFa ?? vehicle.name : vehicle.name;

  return (
    <div className="pt-28 md:pt-36">
      <section className="container-x max-w-3xl pb-24 md:pb-32">
        <HeroIntro>
          <p className="micro-label">{dict.account.label}</p>
          <h1 className="mt-4 text-4xl font-light leading-[1.05] tracking-tight text-fg md:text-5xl rtl:text-3xl rtl:md:text-4xl">
            {dict.account.title}
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-fg/60">
            {dict.account.sub}
          </p>
        </HeroIntro>

        <Reveal delay={0.1} className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-6 border border-line bg-panel p-6 md:p-8">
            <div className="flex items-center gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-accent/40 bg-accent/10 text-lg font-medium text-accent">
                {user.name.charAt(0).toUpperCase()}
              </span>
              <div>
                <p className="text-lg font-medium text-fg">{user.name}</p>
                <p dir="ltr" className="text-sm text-fg/55">
                  {user.email}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={localePath(locale, "/test-drive")}
                className={buttonClass("solid", "sm")}
              >
                {dict.account.bookNew}
              </Link>
              <LogoutButton locale={locale} />
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.15} className="mt-10">
          <h2 className="micro-label">{dict.account.drivesTitle}</h2>
          <div className="mt-6 space-y-4">
            {drives.map((drive) => (
              <div
                key={drive.id}
                className="flex flex-wrap items-center justify-between gap-4 border border-line bg-panel p-5"
              >
                <div>
                  <p className="font-medium text-fg">{vehicleLabel(drive.vehicle)}</p>
                  <p className="mt-1 text-sm text-fg/55">
                    {formatDateLocale(drive.preferredDate, locale)} ·{" "}
                    {formatTime(drive.preferredTime)}
                  </p>
                  {drive.message && (
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-fg/50">
                      {drive.message}
                    </p>
                  )}
                </div>
                <Badge tone={statusTone(drive.status)}>
                  {statusLabel(drive.status)}
                </Badge>
              </div>
            ))}
            {drives.length === 0 && (
              <p className="border border-line bg-panel p-6 text-sm leading-relaxed text-fg/50">
                {dict.account.drivesEmpty}
              </p>
            )}
          </div>
        </Reveal>

        <Reveal delay={0.2} className="mt-10">
          <h2 className="micro-label">{dict.account.inquiriesTitle}</h2>
          <div className="mt-6 space-y-4">
            {inquiries.map((inquiry) => (
              <div
                key={inquiry.id}
                className="flex flex-wrap items-center justify-between gap-4 border border-line bg-panel p-5"
              >
                <div>
                  <p className="font-medium text-fg">{inquiry.subject}</p>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-fg/50">
                    {inquiry.message}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <Badge tone={statusTone(inquiry.status)}>
                    {statusLabel(inquiry.status)}
                  </Badge>
                  <span className="text-xs text-fg/45">
                    {formatDateLocale(inquiry.createdAt.toISOString(), locale)}
                  </span>
                </div>
              </div>
            ))}
            {inquiries.length === 0 && (
              <p className="border border-line bg-panel p-6 text-sm leading-relaxed text-fg/50">
                {dict.account.inquiriesEmpty}
              </p>
            )}
          </div>
        </Reveal>
      </section>
    </div>
  );
}
