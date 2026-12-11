"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * App Router template: remounts on every navigation, giving each page a
 * soft fade-and-rise entrance for a flowing, app-like feel. Exits are not
 * animated (App Router templates only support enter animations).
 */
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 0, y: reduced ? 0 : 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
