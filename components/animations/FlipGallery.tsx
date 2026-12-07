"use client";

import { useState } from "react";
import type { Project } from "@/lib/types";

export function FlipGallery({ project }: { project: Project }) {
  const [flipped, setFlipped] = useState<Set<number>>(new Set());

  function toggle(index: number) {
    setFlipped((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  return (
    <div className="proj-media fg">
      {project.images.map((image, index) => (
        <button
          type="button"
          key={`${image.url}-${index}`}
          className={`fg-card${flipped.has(index) ? " flipped" : ""}`}
          onClick={() => toggle(index)}
          aria-label={`Flip ${image.caption || image.label || project.title}`}
        >
          <span className="fg-inner">
            <span className="fg-face">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.url} alt={image.alt} width={image.width} height={image.height} loading="lazy" />
            </span>
            <span className="fg-back">
              <b>{image.caption || image.label || project.title}</b>
              <small>{image.description || image.tag || "Tap to flip back"}</small>
            </span>
          </span>
        </button>
      ))}
    </div>
  );
}
