"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Decorative full-bleed video background.
 *
 * Loading strategy (fixes slow page loads): the <video> renders with only
 * its poster; the mp4 source is attached and playback begins when the
 * banner comes within ~300px of the viewport (above-the-fold heroes attach
 * immediately). Visitors who prefer reduced motion keep the static poster,
 * and autoplay is always muted + inline. Absolutely positioned inside a
 * relatively positioned parent, so there is no layout shift; aria-hidden
 * marks it as decorative.
 */
export function VideoBanner({
  src,
  poster,
  className,
}: {
  src: string;
  poster?: string;
  className?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return; // keep the poster; no video data is fetched at all
    }
    const video = videoRef.current;
    if (!video) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px" }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!shouldLoad || !video) return;
    video.load();
    video.play().catch(() => {
      /* autoplay can be blocked; the poster and gradient keep the layout */
    });
  }, [shouldLoad]);

  return (
    <video
      ref={videoRef}
      className={cn(
        "absolute inset-0 h-full w-full object-cover transition-opacity duration-700",
        ready ? "opacity-100" : "opacity-0",
        className
      )}
      muted
      loop
      playsInline
      preload="none"
      poster={poster}
      aria-hidden="true"
      tabIndex={-1}
      onCanPlay={() => setReady(true)}
    >
      {shouldLoad ? <source src={src} type="video/mp4" /> : null}
    </video>
  );
}
