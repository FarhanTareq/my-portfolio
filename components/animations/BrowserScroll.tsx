"use client";

import { useEffect, useRef, useState } from "react";
import type { Project } from "@/lib/types";

export function BrowserScroll({ project }: { project: Project }) {
  const images = project.images;
  const [index, setIndex] = useState(0);
  const [hold, setHold] = useState(false);
  const [visible, setVisible] = useState(false);
  const [loadedVersion, setLoadedVersion] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLAnchorElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const imgRefs = useRef<Array<HTMLImageElement | null>>([]);
  const panRef = useRef<Animation | null>(null);
  const progRef = useRef<Animation | null>(null);
  const holdRef = useRef(false);
  const visibleRef = useRef(false);
  const startX = useRef(0);
  const swiped = useRef(false);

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
    holdRef.current = hold;
    visibleRef.current = visible;
    const pan = panRef.current;
    const prog = progRef.current;
    if (!pan || !prog) return;
    if (hold || !visible) {
      pan.pause();
      prog.pause();
    } else {
      pan.play();
      prog.play();
    }
  }, [hold, visible]);

  useEffect(() => {
    if (images.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const view = viewRef.current;
    const bar = barRef.current;
    const img = imgRefs.current[index];
    if (!view || !bar || !img) return;

    panRef.current?.cancel();
    progRef.current?.cancel();

    const distance = Math.min(0, view.clientHeight - img.offsetHeight);
    const duration = Math.min(9500, Math.max(4600, 2400 + Math.abs(distance) * 13));

    const pan = img.animate(
      [
        { transform: "translateY(0)" },
        { transform: "translateY(0)", offset: 0.14, easing: "cubic-bezier(.45,.05,.35,1)" },
        { transform: `translateY(${distance}px)`, offset: 0.86 },
        { transform: `translateY(${distance}px)` },
      ],
      { duration, fill: "both", easing: "linear" },
    );
    const prog = bar.animate(
      [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
      { duration, fill: "both", easing: "linear" },
    );
    panRef.current = pan;
    progRef.current = prog;
    pan.onfinish = () => setIndex((value) => (value + 1) % images.length);

    if (holdRef.current || !visibleRef.current) {
      pan.pause();
      prog.pause();
    }

    return () => {
      pan.onfinish = null;
      pan.cancel();
      prog.cancel();
    };
  }, [index, loadedVersion, images.length]);

  if (!images.length) return null;

  let host = project.url || project.title;
  if (project.url) {
    try {
      host = new URL(project.url).hostname.replace(/^www\./, "");
    } catch {
      host = project.url;
    }
  }

  return (
    <div
      className="bw"
      data-bw
      ref={boxRef}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHold(true);
      }}
      onPointerLeave={(event) => {
        setHold(false);
        event.currentTarget.style.transform = "";
      }}
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse") return;
        const rect = event.currentTarget.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        event.currentTarget.style.transform = `perspective(1200px) rotateY(${x * 5}deg) rotateX(${-y * 4}deg)`;
      }}
    >
      <div className="bw-bar">
        <span className="dots">
          <i />
          <i />
          <i />
        </span>
        <span className="bw-url">{host}</span>
        {project.url ? (
          <a className="bw-ext" href={project.url} target="_blank" rel="noopener">
            Open ↗
          </a>
        ) : null}
      </div>
      <a
        className="bw-view"
        ref={viewRef}
        href={project.url || undefined}
        target="_blank"
        rel="noopener"
        aria-label={`Open ${project.title}`}
        onTouchStart={(event) => {
          startX.current = event.touches[0].clientX;
        }}
        onTouchEnd={(event) => {
          const delta = event.changedTouches[0].clientX - startX.current;
          if (Math.abs(delta) > 45) {
            swiped.current = true;
            window.setTimeout(() => {
              swiped.current = false;
            }, 400);
            setIndex((value) => (value + (delta < 0 ? 1 : -1) + images.length) % images.length);
          }
        }}
        onClick={(event) => {
          if (swiped.current) event.preventDefault();
        }}
      >
        {images.map((image, imageIndex) => (
          <figure className={`sl${imageIndex === index ? " on" : ""}`} key={`${image.url}-${imageIndex}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={(element) => {
                imgRefs.current[imageIndex] = element;
              }}
              src={image.url}
              alt={image.alt}
              width={image.width}
              height={image.height}
              loading={imageIndex === 0 ? "eager" : "lazy"}
              onLoad={() => setLoadedVersion((value) => value + 1)}
            />
          </figure>
        ))}
        <span className="bw-open">Open live site ↗</span>
      </a>
      <i className="bw-prog">
        <b ref={barRef} />
      </i>
      <div className="bw-tabs">
        {images.map((image, imageIndex) => (
          <button
            type="button"
            key={`tab-${image.url}-${imageIndex}`}
            className={imageIndex === index ? "on" : undefined}
            onClick={() => setIndex(imageIndex)}
          >
            {image.caption || `Page ${imageIndex + 1}`}
          </button>
        ))}
      </div>
    </div>
  );
}
