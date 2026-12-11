import Link from "next/link";
import { buttonClass } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-ink px-6 text-center">
      <p className="micro-label">Error 404</p>
      <h1 className="mt-6 text-6xl font-light tracking-tight text-fg md:text-8xl">
        Off the line.
      </h1>
      <p className="mt-6 max-w-md text-base leading-relaxed text-fg/50">
        The page you are looking for is not in this showroom. Return to the
        forecourt below.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <Link href="/" className={buttonClass("solid")}>
          Return home
        </Link>
        <Link href="/models" className={buttonClass("outline")}>
          View models
        </Link>
      </div>
    </div>
  );
}
