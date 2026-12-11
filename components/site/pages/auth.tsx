import Link from "next/link";
import { HeroIntro, Reveal } from "@/components/site/motion";
import { SignInForm, SignUpForm } from "@/components/site/auth-forms";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";

export function AuthPage({
  locale,
  mode,
}: {
  locale: Locale;
  mode: "signin" | "signup";
}) {
  const dict = getDictionary(locale);
  const isSignIn = mode === "signin";

  return (
    <div className="page-top">
      <section className="container-x max-w-md section-sm">
        <HeroIntro>
          <p className="micro-label">{dict.auth.label}</p>
          <h1 className="display-2 mt-6 text-fg">
            {isSignIn ? dict.auth.signInTitle : dict.auth.signUpTitle}
          </h1>
          <p className="lede mt-5">
            {isSignIn ? dict.auth.signInSub : dict.auth.signUpSub}
          </p>
        </HeroIntro>
        <Reveal delay={0.1}>
          <div className="card mt-8 p-6 md:p-8">
            {isSignIn ? (
              <SignInForm locale={locale} />
            ) : (
              <SignUpForm locale={locale} />
            )}
          </div>
          <p className="mt-6 text-center text-sm text-fg/60">
            {isSignIn ? dict.auth.noAccount : dict.auth.haveAccount}{" "}
            <Link
              href={localePath(locale, isSignIn ? "/signup" : "/signin")}
              className="font-medium text-accent transition-colors hover:text-fg"
            >
              {isSignIn ? dict.auth.signUpCta : dict.auth.signInCta}
            </Link>
          </p>
        </Reveal>
      </section>
    </div>
  );
}
