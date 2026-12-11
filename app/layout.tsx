import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "@fontsource/inter/300.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "./globals.css";

// Self-hosted Estedad (SIL OFL 1.1) serves the Farsi tree; Inter ships from
// @fontsource so no request ever leaves the server (next/font/google is
// unreachable from Iran).
const estedad = localFont({
  src: [
    { path: "./fonts/Estedad-Light.woff2", weight: "300", style: "normal" },
    { path: "./fonts/Estedad-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Estedad-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/Estedad-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "./fonts/Estedad-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-estedad",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "TIGARD CARS — Premium Cars of the Iranian Market",
    template: "%s — TIGARD CARS",
  },
  description:
    "Tigard Cars is a premium car showroom on Valiasr Street, Tehran, offering the Lucano, Fownix, Haval, GAC and KMC lineups with guide prices, test drives and after-sales service.",
};

export const viewport: Viewport = {
  themeColor: "#0A0A0B",
};

// Runs before first paint to apply the saved theme (defaulting to dark),
// preventing a flash of the wrong palette.
const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("tigard-theme");if(t!=="light"&&t!=="dark"){t="dark";}document.documentElement.setAttribute("data-theme",t);}catch(e){document.documentElement.setAttribute("data-theme","dark");}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-theme="dark"
      data-scroll-behavior="smooth"
      className={estedad.variable}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-ink font-sans text-fg antialiased">
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        {children}
      </body>
    </html>
  );
}
