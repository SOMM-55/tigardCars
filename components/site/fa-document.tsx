"use client";

import { useEffect } from "react";

/**
 * Keeps document.documentElement in sync with the Farsi route tree:
 * sets lang="fa" and dir="rtl" on mount and restores lang="en" / dir="ltr"
 * on unmount, so the root <html> element always matches the visible page.
 */
export function FaDocumentLang() {
  useEffect(() => {
    const previousLang = document.documentElement.lang;
    const previousDir = document.documentElement.dir;
    document.documentElement.lang = "fa";
    document.documentElement.dir = "rtl";
    return () => {
      document.documentElement.lang = previousLang || "en";
      document.documentElement.dir = previousDir || "ltr";
    };
  }, []);
  return null;
}
