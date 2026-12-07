"use client";

import { useEffect, useRef, useState } from "react";
import type { Project, ProjectImage } from "@/lib/types";

const COLUMN_CLASSES = ["lc-col up a", "lc-col dn b", "lc-col up c"];

export function TiltedWall({ project }: { project: Project }) {
  const stageRef = useRef<HTMLAnchorElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => setVisible(entry.isIntersecting)),
      { threshold: 0.1 },
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const columns: ProjectImage[][] = [[], [], []];
  project.images.forEach((image, index) => {
    const column = typeof image.column === "number" ? image.column : index % 3;
    columns[Math.min(2, Math.max(0, column))].push(image);
  });

  return (
    <a
      className={`lc-stage${visible ? "" : " off"}`}
      data-wall
      href={project.url || undefined}
      target="_blank"
      rel="noopener"
      aria-label={`Open ${project.title}`}
      ref={stageRef}
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse" || !stageRef.current) return;
        const rect = stageRef.current.getBoundingClientRect();
        stageRef.current.style.setProperty(
          "--px",
          String(((event.clientX - rect.left) / rect.width - 0.5) * 2),
        );
        stageRef.current.style.setProperty(
          "--py",
          String(((event.clientY - rect.top) / rect.height - 0.5) * 2),
        );
      }}
      onPointerLeave={() => {
        stageRef.current?.style.setProperty("--px", "0");
        stageRef.current?.style.setProperty("--py", "0");
      }}
    >
      <div className="lc-wall">
        {columns.map((column, columnIndex) => {
          if (!column.length) return null;
          const tiles = Array.from({ length: 4 }).flatMap((_, copy) =>
            column.map((image, index) => ({ image, key: `${copy}-${index}` })),
          );
          return (
            <div className={COLUMN_CLASSES[columnIndex]} key={columnIndex}>
              {tiles.map(({ image, key }) => (
                <figure className="lc-tile" key={`${columnIndex}-${key}-${image.url}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image.url}
                    alt={image.alt}
                    width={image.width}
                    height={image.height}
                    loading="lazy"
                  />
                  {image.label || image.caption ? <i>{image.label || image.caption}</i> : null}
                </figure>
              ))}
            </div>
          );
        })}
      </div>
      <span className="lc-open">Open live site ↗</span>
    </a>
  );
}
