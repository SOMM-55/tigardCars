"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { buttonClass } from "@/components/ui/button";
import { LogoutIcon, MenuIcon, UserIcon, XIcon } from "@/components/icons";
import { ThemeToggle } from "@/components/theme-toggle";
import { getDictionary, localePath, toggleLocalePath, type Locale } from "@/lib/i18n";

const LANG_TOGGLE_CLASS =
  "inline-flex items-center justify-center rounded-full border border-fg/20 px-3.5 py-1.5 text-xs font-medium tracking-wide text-fg/70 transition-colors hover:border-accent/70 hover:text-fg";

export function SiteHeader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const locale: Locale =
    pathname === "/fa" || pathname.startsWith("/fa/") ? "fa" : "en";
  const dict = getDictionary(locale);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<{ name: string } | null>(null);

  const navItems = [
    { href: localePath(locale, "/models"), label: dict.nav.models },
    { href: localePath(locale, "/prices"), label: dict.nav.prices },
    { href: localePath(locale, "/brand"), label: dict.nav.brand },
    { href: localePath(locale, "/test-drive"), label: dict.nav.testDrive },
    { href: localePath(locale, "/contact"), label: dict.nav.contact },
  ];

  // Language toggle: links to the equivalent page in the other locale,
  // preserving the query string (e.g. ?vehicle=slug pre-selection).
  const isFa = locale === "fa";
  const query = searchParams.toString();
  const toggleHref = toggleLocalePath(pathname, query);
  const toggleLabel = isFa ? dict.nav.enLabel : dict.nav.faLabel;
  const toggleAria = isFa ? dict.nav.switchToEn : dict.nav.switchToFa;

  // Customer session state: signed-in visitors get an account link.
  useEffect(() => {
    let active = true;
    fetch("/api/user/me")
      .then((response) => response.json())
      .then((data: { user?: { name: string } | null }) => {
        if (active) setUser(data.user ?? null);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  const signOut = async () => {
    try {
      await fetch("/api/user/logout", { method: "POST" });
    } catch {
      /* best-effort; the cookie clears server-side */
    }
    setUser(null);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={cn(
        "site-header-veil fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled || open
          ? "border-b border-line bg-ink/90 backdrop-blur-md"
          : "border-b border-transparent bg-gradient-to-b from-ink/80 to-transparent"
      )}
    >
      <div className="container-x flex h-16 items-center justify-between gap-3 md:h-20">
        <Link
          href={localePath(locale, "/")}
          aria-label={dict.nav.homeAria}
          className="flex items-baseline gap-2.5"
        >
          <span className="latin text-lg font-semibold tracking-[0.42em] text-fg">TIGARD</span>
          <span className="latin hidden text-[10px] font-semibold uppercase tracking-[0.3em] text-accent sm:inline">
            Cars
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label={dict.nav.primaryAria}>
          {navItems.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-sm font-medium tracking-wide transition-colors",
                  active ? "text-fg" : "text-fg/60 hover:text-fg"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 md:flex">
            {user ? (
              <>
                <Link
                  href={localePath(locale, "/account")}
                  className="inline-flex items-center gap-2 text-sm font-medium text-fg/70 transition-colors hover:text-fg"
                >
                  <UserIcon className="h-4 w-4" />
                  {dict.nav.account}
                </Link>
                <button
                  type="button"
                  onClick={signOut}
                  aria-label={dict.nav.signOut}
                  title={dict.nav.signOut}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full text-fg/50 transition-colors hover:text-fg"
                >
                  <LogoutIcon className="h-4 w-4" />
                </button>
              </>
            ) : (
              <Link
                href={localePath(locale, "/signin")}
                className="inline-flex items-center gap-2 text-sm font-medium text-fg/70 transition-colors hover:text-fg"
              >
                <UserIcon className="h-4 w-4" />
                {dict.nav.signIn}
              </Link>
            )}
          </div>
          <div className="hidden md:block">
            <Link
              href={toggleHref}
              className={cn(LANG_TOGGLE_CLASS, !isFa && "font-fa")}
              aria-label={toggleAria}
            >
              {toggleLabel}
            </Link>
          </div>
          <div className="hidden md:block">
            <ThemeToggle />
          </div>
          <div className="hidden md:block">
            <Link
              href={localePath(locale, "/test-drive")}
              className={buttonClass("outline", "sm")}
            >
              {dict.nav.bookTestDrive}
            </Link>
          </div>
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center text-fg md:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? dict.nav.closeMenu : dict.nav.openMenu}
            aria-expanded={open}
            aria-controls="mobile-nav"
          >
            {open ? <XIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-nav" className="border-t border-line bg-ink md:hidden">
          <nav className="container-x flex flex-col gap-1 py-6" aria-label={dict.nav.mobileAria}>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="border-b border-fg/10 py-4 text-lg font-light tracking-wide text-fg/80 transition-colors hover:text-fg"
              >
                {item.label}
              </Link>
            ))}
            {user ? (
              <Link
                href={localePath(locale, "/account")}
                className="border-b border-fg/10 py-4 text-lg font-light tracking-wide text-fg/80 transition-colors hover:text-fg"
              >
                {dict.nav.account}
              </Link>
            ) : (
              <Link
                href={localePath(locale, "/signin")}
                className="border-b border-fg/10 py-4 text-lg font-light tracking-wide text-fg/80 transition-colors hover:text-fg"
              >
                {dict.nav.signIn}
              </Link>
            )}
            <Link
              href={localePath(locale, "/test-drive")}
              className={buttonClass("solid", "md", "mt-6 w-full")}
            >
              {dict.nav.bookTestDrive}
            </Link>
            <div className="mt-4 flex items-center gap-3">
              <Link
                href={toggleHref}
                className={cn(LANG_TOGGLE_CLASS, !isFa && "font-fa")}
                aria-label={toggleAria}
              >
                {toggleLabel}
              </Link>
              <ThemeToggle />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
