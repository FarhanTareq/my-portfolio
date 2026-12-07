"use client";

import { useEffect } from "react";

function startCounter(element: HTMLElement) {
  if (element.dataset.counted === "1") return;
  element.dataset.counted = "1";
  const to = Number(element.dataset.n ?? 0);
  if (!Number.isFinite(to)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    element.textContent = String(to);
    return;
  }
  const start = performance.now();
  const frame = (now: number) => {
    const progress = Math.min((now - start) / 1400, 1);
    element.textContent = String(Math.round(to * (1 - Math.pow(1 - progress, 3))));
    if (progress < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

export function RevealObserver() {
  useEffect(() => {
    const targets = document.querySelectorAll<HTMLElement>(".rv, .rec");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const element = entry.target as HTMLElement;
          element.classList.add("in");
          element.querySelectorAll<HTMLElement>("[data-n]").forEach(startCounter);
          observer.unobserve(element);
        });
      },
      { threshold: 0.15 },
    );

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!window.matchMedia("(hover:hover)").matches) return;
    const cards = Array.from(document.querySelectorAll<HTMLElement>(".card:not(form)"));
    const cleanups = cards.map((card) => {
      const move = (event: PointerEvent) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(700px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-6px)`;
      };
      const leave = () => {
        card.style.transform = "";
      };
      card.addEventListener("pointermove", move);
      card.addEventListener("pointerleave", leave);
      return () => {
        card.removeEventListener("pointermove", move);
        card.removeEventListener("pointerleave", leave);
      };
    });
    return () => cleanups.forEach((cleanup) => cleanup());
  }, []);

  return null;
}
