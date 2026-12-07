"use client";

import { useEffect } from "react";

export function ScrollToSection({ section }: { section?: string }) {
  useEffect(() => {
    if (!section || section === "home") {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }
    const timer = window.setTimeout(() => {
      const element = document.getElementById(section);
      if (element) element.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [section]);

  return null;
}
