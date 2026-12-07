"use client";

import { useEffect, useRef, useState } from "react";
import type { Project } from "@/lib/types";

export function Carousel({ project }: { project: Project }) {
  const images = project.images;
  const [index, setIndex] = useState(0);
  const [hold, setHold] = useState(false);
  const [visible, setVisible] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const startX = useRef(0);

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
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % images.length), 5000);
    return () => window.clearInterval(timer);
  }, [visible, hold, images.length]);

  if (!images.length) return null;
  const active = images[index];

  const move = (delta: number) => setIndex((value) => (value + delta + images.length) % images.length);

  return (
    <div
      className="proj-media car"
      ref={boxRef}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHold(true);
      }}
      onPointerLeave={() => setHold(false)}
      onTouchStart={(event) => {
        startX.current = event.touches[0].clientX;
      }}
      onTouchEnd={(event) => {
        const delta = event.changedTouches[0].clientX - startX.current;
        if (Math.abs(delta) > 40) move(delta < 0 ? 1 : -1);
      }}
    >
      <div className="car-view">
        <div className="car-track" style={{ transform: `translateX(-${index * 100}%)` }}>
          {images.map((image, imageIndex) => (
            <figure className="car-slide" key={`${image.url}-${imageIndex}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.url} alt={image.alt} width={image.width} height={image.height} loading="lazy" />
            </figure>
          ))}
        </div>
        <button className="car-nav prev" type="button" aria-label="Previous image" onClick={() => move(-1)}>
          ‹
        </button>
        <button className="car-nav next" type="button" aria-label="Next image" onClick={() => move(1)}>
          ›
        </button>
      </div>
      <div className="car-cap">
        <div>
          <b>{active.caption || project.title}</b>
          {active.description ? <small>{active.description}</small> : null}
        </div>
        <div className="car-dots">
          {images.map((image, imageIndex) => (
            <button
              type="button"
              key={`dot-${image.url}-${imageIndex}`}
              aria-label={image.caption || `Slide ${imageIndex + 1}`}
              className={imageIndex === index ? "on" : undefined}
              onClick={() => setIndex(imageIndex)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
