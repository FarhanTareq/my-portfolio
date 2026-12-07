"use client";

import { useEffect, useRef, useState } from "react";
import type { Project } from "@/lib/types";

export function PhoneCoverflow({ project }: { project: Project }) {
  const images = project.images;
  const [index, setIndex] = useState(0);
  const [hold, setHold] = useState(false);
  const [visible, setVisible] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const startX = useRef(0);
  const reduce = useRef(false);

  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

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
    if (!visible || hold || reduce.current || images.length < 2) return;
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % images.length), 4200);
    return () => window.clearInterval(timer);
  }, [visible, hold, images.length]);

  function position(positionIndex: number) {
    const total = images.length;
    if (total < 2) return "c";
    const distance = (positionIndex - index + total) % total;
    if (distance === 0) return "c";
    if (distance === 1) return "r";
    if (distance === total - 1) return "l";
    return "b";
  }

  const active = images[index];
  if (!active) return null;

  return (
    <div
      className="ph"
      data-phones
      ref={boxRef}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHold(true);
      }}
      onPointerLeave={() => setHold(false)}
    >
      <div
        className="ph-stage"
        onTouchStart={(event) => {
          startX.current = event.touches[0].clientX;
        }}
        onTouchEnd={(event) => {
          const delta = event.changedTouches[0].clientX - startX.current;
          if (Math.abs(delta) > 40) {
            setIndex((value) => (value + (delta < 0 ? 1 : -1) + images.length) % images.length);
          }
        }}
      >
        {images.map((image, imageIndex) => (
          <div
            className="phone"
            data-pos={position(imageIndex)}
            key={`${image.url}-${imageIndex}`}
            onClick={(event) => {
              if (imageIndex !== index) {
                event.preventDefault();
                setIndex(imageIndex);
              }
            }}
          >
            <div className="scr">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.url}
                alt={image.alt}
                width={image.width}
                height={image.height}
                loading={imageIndex === 0 ? "eager" : "lazy"}
              />
            </div>
            {imageIndex === index && project.url ? (
              <a
                className="ph-link"
                href={project.url}
                target="_blank"
                rel="noopener"
                aria-label={`Open ${project.title}`}
              />
            ) : null}
          </div>
        ))}
      </div>
      <div className="ph-cap sw" key={index}>
        <b>{active.caption || active.label || project.title}</b>
        <span>{active.description || project.summary}</span>
        {active.tag ? <small>{active.tag}</small> : null}
      </div>
      <div className="ph-dots">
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
  );
}
