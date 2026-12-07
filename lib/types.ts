import type { ObjectId } from "mongodb";

export type AnimationPreset =
  | "auto"
  | "phone-coverflow"
  | "browser-scroll"
  | "tilted-wall"
  | "carousel"
  | "masonry"
  | "stacked-cards"
  | "parallax"
  | "flip-gallery"
  | "marquee"
  | "showcase-grid";

export type ResolvedAnimation = Exclude<AnimationPreset, "auto">;

export interface ProjectImage {
  key?: string;
  url: string;
  alt: string;
  /** Big caption shown under / over the visual. */
  caption?: string;
  /** Supporting sentence for the caption. */
  description?: string;
  /** Small pill label (e.g. "Live store", "Admin panel · private"). */
  tag?: string;
  /** Overlay label used by the tilted-wall preset. */
  label?: string;
  width?: number;
  height?: number;
  /** Column index for multi-column presets (0-2). */
  column?: number;
}

export interface ProjectStat {
  value: number;
  suffix?: string;
  label: string;
}

export type ProjectLayout = "default" | "reversed";
export type ProjectTheme = "default" | "gold";

export interface ProjectInput {
  slug: string;
  order: number;
  category: string;
  title: string;
  summary: string;
  description?: string;
  tags: string[];
  url?: string;
  ctaLabel?: string;
  layout?: ProjectLayout;
  theme?: ProjectTheme;
  animation?: AnimationPreset;
  images: ProjectImage[];
  stats?: ProjectStat[];
  featured?: boolean;
  published?: boolean;
}

export interface ProjectRecord extends Omit<ProjectInput, "order"> {
  _id?: ObjectId;
  order: number;
  number: string;
  createdAt: Date;
  updatedAt: Date;
}

/** Serializable shape passed to client components. */
export interface Project extends ProjectInput {
  id: string;
  number: string;
}

export interface AdminSession {
  role: "admin";
  email: string;
  exp: number;
}
