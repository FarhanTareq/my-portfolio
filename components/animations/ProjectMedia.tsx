"use client";

import { resolveAnimation } from "@/lib/animations";
import type { Project } from "@/lib/types";
import { BrowserScroll } from "./BrowserScroll";
import { Carousel } from "./Carousel";
import { FlipGallery } from "./FlipGallery";
import { Marquee } from "./Marquee";
import { Masonry } from "./Masonry";
import { Parallax } from "./Parallax";
import { PhoneCoverflow } from "./PhoneCoverflow";
import { ShowcaseGrid } from "./ShowcaseGrid";
import { StackedCards } from "./StackedCards";
import { TiltedWall } from "./TiltedWall";

export function ProjectMedia({ project }: { project: Project }) {
  if (!project.images.length) {
    return <div className="proj-media" style={{ aspectRatio: "16 / 10" }} aria-hidden="true" />;
  }

  const preset = resolveAnimation(project.animation, project.images);

  switch (preset) {
    case "phone-coverflow":
      return <PhoneCoverflow project={project} />;
    case "browser-scroll":
      return <BrowserScroll project={project} />;
    case "tilted-wall":
      return <TiltedWall project={project} />;
    case "carousel":
      return <Carousel project={project} />;
    case "masonry":
      return <Masonry project={project} />;
    case "stacked-cards":
      return <StackedCards project={project} />;
    case "parallax":
      return <Parallax project={project} />;
    case "flip-gallery":
      return <FlipGallery project={project} />;
    case "marquee":
      return <Marquee project={project} />;
    case "showcase-grid":
    default:
      return <ShowcaseGrid project={project} />;
  }
}
