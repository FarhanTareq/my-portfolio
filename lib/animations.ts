import type { AnimationPreset, ProjectImage, ResolvedAnimation } from "@/lib/types";

export interface AnimationMeta {
  id: AnimationPreset;
  label: string;
  description: string;
  /** Minimum number of images that make this preset look good. */
  minImages: number;
  /** Suggested number of images (used for the admin hint). */
  idealImages: number;
}

export const ANIMATION_PRESETS: AnimationMeta[] = [
  {
    id: "auto",
    label: "Auto (Recommended)",
    description:
      "Picks the best animation from your uploaded pictures — portrait images become phones, wide images become a browser, many images become a wall.",
    minImages: 1,
    idealImages: 4,
  },
  {
    id: "phone-coverflow",
    label: "Phone coverflow",
    description: "3D phone mockups that fan out and auto-rotate. Best for mobile app or store screenshots.",
    minImages: 2,
    idealImages: 4,
  },
  {
    id: "browser-scroll",
    label: "Browser scroll",
    description: "A browser window whose screenshots scroll by themselves with tabs and a progress bar. Best for websites.",
    minImages: 2,
    idealImages: 4,
  },
  {
    id: "tilted-wall",
    label: "Tilted wall",
    description: "An endless, tilted wall of screenshots that drifts and reacts to the pointer. Best for many images.",
    minImages: 4,
    idealImages: 8,
  },
  {
    id: "carousel",
    label: "Carousel",
    description: "A smooth horizontal carousel with captions and arrows. A safe, clean default.",
    minImages: 2,
    idealImages: 5,
  },
  {
    id: "masonry",
    label: "Masonry gallery",
    description: "A staggered grid with reveal-on-scroll and hover zoom. Great for mixed aspect ratios.",
    minImages: 3,
    idealImages: 6,
  },
  {
    id: "stacked-cards",
    label: "Stacked cards",
    description: "Cards stacked like a deck that shuffle and swipe. Modern and playful.",
    minImages: 2,
    idealImages: 4,
  },
  {
    id: "parallax",
    label: "Parallax layers",
    description: "Layered images that move at different speeds as you scroll or move the pointer.",
    minImages: 3,
    idealImages: 5,
  },
  {
    id: "flip-gallery",
    label: "Flip gallery",
    description: "3D flip cards that reveal the screenshot on hover or tap.",
    minImages: 2,
    idealImages: 4,
  },
  {
    id: "marquee",
    label: "Marquee strip",
    description: "A continuous strip of screenshots scrolling across the card. Needs a wider canvas.",
    minImages: 3,
    idealImages: 6,
  },
  {
    id: "showcase-grid",
    label: "Showcase grid",
    description: "A clean responsive grid with captions. Works with any number of images.",
    minImages: 1,
    idealImages: 3,
  },
];

export const ANIMATION_IDS = ANIMATION_PRESETS.map((preset) => preset.id);

export function getAnimationMeta(id: AnimationPreset): AnimationMeta {
  return ANIMATION_PRESETS.find((preset) => preset.id === id) ?? ANIMATION_PRESETS[0];
}

export function resolveAnimation(
  animation: AnimationPreset | undefined,
  images: ProjectImage[],
): ResolvedAnimation {
  if (animation && animation !== "auto") return animation;

  const total = images.length;
  if (total === 0) return "showcase-grid";

  const measured = images.filter((image) => image.width && image.height);
  const portrait = measured.filter((image) => (image.height ?? 0) > (image.width ?? 0)).length;
  const landscape = measured.filter((image) => (image.width ?? 0) >= (image.height ?? 0)).length;
  const base = measured.length || total;
  const portraitRatio = portrait / base;
  const landscapeRatio = landscape / base;

  if (total >= 6 && portraitRatio < 0.7 && landscapeRatio < 0.7) return "tilted-wall";
  if (portraitRatio >= 0.6) return total >= 3 ? "phone-coverflow" : "stacked-cards";
  if (landscapeRatio >= 0.6) return total >= 3 ? "browser-scroll" : "carousel";
  if (total >= 6) return "masonry";
  if (total >= 2) return "carousel";
  return "showcase-grid";
}
