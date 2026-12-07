import { z } from "zod";

export const ANIMATION_IDS = [
  "auto",
  "phone-coverflow",
  "browser-scroll",
  "tilted-wall",
  "carousel",
  "masonry",
  "stacked-cards",
  "parallax",
  "flip-gallery",
  "marquee",
  "showcase-grid",
] as const;

export const projectImageSchema = z.object({
  key: z.string().max(400).optional(),
  url: z.string().trim().min(1, "Image URL is required").max(2000),
  alt: z.string().trim().max(240).optional().default(""),
  caption: z.string().trim().max(120).optional(),
  description: z.string().trim().max(280).optional(),
  tag: z.string().trim().max(80).optional(),
  label: z.string().trim().max(60).optional(),
  width: z.number().int().positive().max(20000).optional(),
  height: z.number().int().positive().max(20000).optional(),
  column: z.number().int().min(0).max(2).optional(),
});

export const projectStatSchema = z.object({
  value: z.number().finite().min(0).max(1_000_000_000),
  suffix: z.string().trim().max(6).optional(),
  label: z.string().trim().min(1, "Stat label is required").max(80),
});

export const slugSchema = z
  .string()
  .trim()
  .min(2, "Slug is too short")
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes only");

export const projectDraftSchema = z.object({
  slug: slugSchema,
  order: z.number().int().min(0).max(999).optional(),
  category: z.string().trim().min(1, "Category is required").max(140),
  title: z.string().trim().min(1, "Title is required").max(140),
  summary: z.string().trim().min(1, "Summary is required").max(400),
  description: z.string().trim().max(1600).optional().default(""),
  tags: z.array(z.string().trim().min(1).max(80)).max(24).optional().default([]),
  url: z.string().trim().max(2000).optional().default(""),
  ctaLabel: z.string().trim().max(80).optional().default("Visit live website"),
  layout: z.enum(["default", "reversed"]).optional().default("default"),
  theme: z.enum(["default", "gold"]).optional().default("default"),
  animation: z.enum(ANIMATION_IDS).optional().default("auto"),
  images: z.array(projectImageSchema).min(1, "Add at least one image").max(24).optional().default([]),
  stats: z.array(projectStatSchema).max(6).optional().default([]),
  featured: z.boolean().optional().default(false),
  published: z.boolean().optional().default(true),
});

export type ProjectDraftInput = z.infer<typeof projectDraftSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email").max(200),
  password: z.string().min(1, "Password is required").max(200),
});

export const reorderSchema = z.object({
  ids: z.array(z.string().trim().min(1)).min(1).max(500),
});

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
