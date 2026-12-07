"use client";

import { useRef } from "react";
import type { Project } from "@/lib/types";

export function Parallax({ project }: { project: Project }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const images = project.images.slice(0, 3);

  return (
    <div
      className="proj-media px"
      ref={stageRef}
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse" || !stageRef.current) return;
        const rect = stageRef.current.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        stageRef.current.querySelectorAll<HTMLElement>(".px-layer").forEach((layer, layerIndex) => {
          const depth = (layerIndex + 1) * 12;
          layer.style.transform = `translate(${x * depth}px,${y * depth}px)`;
        });
      }}
      onPointerLeave={() => {
        stageRef.current
          ?.querySelectorAll<HTMLElement>(".px-layer")
          .forEach((layer) => {
            layer.style.transform = "";
          });
      }}
    >
      {images.map((image, imageIndex) => (
        <div className="px-layer" key={`${image.url}-${imageIndex}`} style={{ zIndex: imageIndex + 1 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image.url} alt={image.alt} width={image.width} height={image.height} loading="lazy" />
        </div>
      ))}
      <div className="px-glow" />
    </div>
  );
}
