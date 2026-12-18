"use client";

import { useEffect } from "react";

export function ScrollReveal() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;

    const targets = document.querySelectorAll(".fertility-page main :is([data-scroll-reveal], .questions-copy .checks li, .videos article)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute("data-revealed", "");
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -18px 0px" });

    function syncMotion() {
      observer.disconnect();
      if (motion.matches) return;
      for (const target of targets) {
        if (!target.hasAttribute("data-revealed")) observer.observe(target);
      }
    }

    syncMotion();
    motion.addEventListener("change", syncMotion);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", syncMotion);
    };
  }, []);

  return null;
}
