"use client";

import { useEffect, useRef } from "react";
import type { Project } from "@/lib/types";

export function Masonry({ project }: { project: Project }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const figures = Array.from(root.querySelectorAll<HTMLElement>(".mz figure"));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 },
    );
    figures.forEach((figure) => observer.observe(figure));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="proj-media">
      <div className="mz" ref={rootRef}>
        {project.images.map((image, index) => (
          <figure key={`${image.url}-${index}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image.url} alt={image.alt} width={image.width} height={image.height} loading="lazy" />
            {image.caption || image.label ? <figcaption>{image.caption || image.label}</figcaption> : null}
          </figure>
        ))}
      </div>
    </div>
  );
}
