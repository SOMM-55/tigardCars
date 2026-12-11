"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import {
  animate,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type Variants,
} from "framer-motion";

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
const RISE = 24;

/**
 * Fades and rises content ~24px when scrolled into view.
 * Respects prefers-reduced-motion (opacity-only fade, no transform).
 */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduced ? 0 : RISE }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-72px" }}
      transition={{ duration: 0.6, ease: EASE_OUT, delay }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Container for staggered reveals of grids and lists. Children should be
 * <StaggerItem> elements.
 */
export function StaggerContainer({
  children,
  className,
  stagger = 0.09,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
}) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-56px" }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: stagger, delayChildren: 0.08 } },
      }}
    >
      {children}
    </motion.div>
  );
}

/** Individual staggered item: fades and rises when the container reveals. */
export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const variants: Variants = {
    hidden: { opacity: 0, y: reduced ? 0 : RISE },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: EASE_OUT },
    },
  };
  return (
    <motion.div className={className} variants={variants}>
      {children}
    </motion.div>
  );
}

/**
 * On-mount staggered intro for hero label / headline / subcopy / CTAs.
 * Each direct child is wrapped in a motion item automatically.
 */
export function HeroIntro({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const itemVariants: Variants = {
    hidden: { opacity: 0, y: reduced ? 0 : RISE + 4 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.7, ease: EASE_OUT },
    },
  };
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
      }}
    >
      {Children.toArray(children)
        .filter(Boolean)
        .map((child, index) => (
          <motion.div key={index} variants={itemVariants}>
            {child}
          </motion.div>
        ))}
    </motion.div>
  );
}

/**
 * Animated number counter that starts when scrolled into view.
 * Renders the final value on the server so there is no hydration mismatch;
 * the count animation runs after hydration once the element enters the viewport.
 */
export function CountUp({
  value,
  suffix = "",
  locale = "en",
  duration = 1.2,
  suffixClassName = "text-accent",
}: {
  value: number;
  suffix?: string;
  locale?: "en" | "fa";
  duration?: number;
  suffixClassName?: string;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-48px" });
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!inView) return;
    if (reduced) {
      setDisplay(value);
      return;
    }
    const controls = animate(0, value, {
      duration,
      ease: "easeOut",
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [inView, value, reduced, duration]);

  const formatted = new Intl.NumberFormat(
    locale === "fa" ? "fa-IR" : "en-US"
  ).format(display);

  return (
    <span ref={ref}>
      {formatted}
      {suffix ? <span className={suffixClassName}>{suffix}</span> : null}
    </span>
  );
}

/**
 * Subtle vertical parallax (default +/- 40px) for imagery such as the
 * design-philosophy image. Disabled under prefers-reduced-motion.
 */
export function Parallax({
  children,
  className,
  distance = 40,
}: {
  children: ReactNode;
  className?: string;
  distance?: number;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [distance, -distance]);

  if (reduced) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div ref={ref} style={{ y }} className={className}>
      {children}
    </motion.div>
  );
}

/**
 * Editorial word-by-word headline reveal: each word rises out of an
 * overflow-hidden mask with a soft stagger. Words are split on spaces only,
 * which is script-safe for both English and Farsi (the connected Arabic
 * script is never broken because letters inside a word stay together).
 */
export function TextReveal({
  text,
  className,
  as: Tag = "h2",
  delay = 0,
  stagger = 0.07,
}: {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "p";
  delay?: number;
  stagger?: number;
}) {
  const reduced = useReducedMotion();
  const words = text.split(" ").filter(Boolean);
  const item: Variants = {
    hidden: { opacity: 0, y: reduced ? 0 : "110%" },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.7, ease: EASE_OUT },
    },
  };
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-48px" }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: stagger, delayChildren: delay } },
      }}
      className={className}
    >
      <Tag>
        {words.map((word, index) => (
          <span key={index} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
            <motion.span className="inline-block will-change-transform" variants={item}>
              {word}
              {index < words.length - 1 ? "\u00A0" : ""}
            </motion.span>
          </span>
        ))}
      </Tag>
    </motion.div>
  );
}

/**
 * Cinematic image reveal: the frame opens from a clip-path mask while the
 * image settles from a slight zoom, like a curtain lifting. Reduced motion
 * shows the plain content.
 */
export function ImageReveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  if (reduced) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      className={className}
      initial={{ clipPath: "inset(8% 6% 8% 6%)", opacity: 0 }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
      viewport={{ once: true, margin: "-56px" }}
      transition={{ duration: 1.1, ease: EASE_OUT, delay }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Hairline reading-progress bar pinned to the top of the viewport.
 * Spring-smoothed, respects reduced motion by staying static at full width.
 */
export function ScrollProgress() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
    restDelta: 0.001,
  });
  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[60] h-px origin-left bg-gradient-to-r from-accent/0 via-accent to-accent/0"
      style={reduced ? { scaleX: 1, opacity: 0.35 } : { scaleX }}
    />
  );
}

/**
 * Infinite luxury marquee strip (pure CSS keyframes, GPU-friendly
 * transform loop). The track duplicates its children so the loop is
 * seamless; reduced motion renders a static, wrapped row instead.
 */
export function Marquee({
  children,
  className,
  duration = 38,
}: {
  children: ReactNode;
  className?: string;
  duration?: number;
}) {
  const reduced = useReducedMotion();
  if (reduced) {
    return (
      <div className={`flex flex-wrap items-center justify-center gap-x-10 gap-y-2 py-6 ${className ?? ""}`}>
        {children}
      </div>
    );
  }
  return (
    <div className={`overflow-hidden ${className ?? ""}`} aria-hidden="true">
      <div
        className="marquee-track flex w-max items-center gap-x-10"
        style={{ animationDuration: `${duration}s` }}
      >
        {children}
        {children}
      </div>
    </div>
  );
}
