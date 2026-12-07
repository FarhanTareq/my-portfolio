"use client";

import { useEffect, useRef, useState } from "react";
import type { Project } from "@/lib/types";

export function StackedCards({ project }: { project: Project }) {
  const images = project.images;
  const [index, setIndex] = useState(0);
  const [hold, setHold] = useState(false);
  const [visible, setVisible] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => setVisible(entry.isIntersecting)),
      { threshold: 0.25 },
    );
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || hold || images.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % images.length), 3400);
    return () => window.clearInterval(timer);
  }, [visible, hold, images.length]);

  if (!images.length) return null;
  const total = images.length;

  return (
    <div
      className="proj-media stk"
      ref={boxRef}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHold(true);
      }}
      onPointerLeave={() => setHold(false)}
      onClick={() => setIndex((value) => (value + 1) % total)}
    >
      <span className="stk-hint">Click to shuffle</span>
      {images.map((image, imageIndex) => {
        const offset = (imageIndex - index + total) % total;
        return (
          <figure
            className="stk-card"
            key={`${image.url}-${imageIndex}`}
            style={{
              zIndex: total - offset,
              opacity: offset > 3 ? 0 : 1,
              transform: `translate(-50%,-50%) translateY(${offset * -14}px) scale(${1 - offset * 0.055}) rotateX(${offset * 2}deg)`,
              pointerEvents: offset === 0 ? "auto" : "none",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image.url} alt={image.alt} width={image.width} height={image.height} loading="lazy" />
            {image.caption || image.label ? (
              <figcaption>{image.caption || image.label}</figcaption>
            ) : null}
          </figure>
        );
      })}
    </div>
  );
}
