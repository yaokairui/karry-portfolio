import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const baseSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  draft: z.boolean().default(false),
  tags: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  demo: z.boolean().default(false),
  category: z.string().optional(),
  editorHtml: z.string().optional(),
  editorHeadings: z
    .array(z.object({ depth: z.number(), text: z.string(), slug: z.string() }))
    .optional(),
});

const projects = defineCollection({
  loader: glob({
    base: "./src/content/projects",
    pattern: "{en,zh}/**/*.{md,mdx}",
  }),
  schema: baseSchema.extend({
    repository: z.url().optional(),
    website: z.url().optional(),
    demoPackage: z
      .object({ id: z.uuid(), name: z.string().min(1).max(255) })
      .optional(),
    stack: z.array(z.string()).default([]),
    status: z.string().optional(),
    order: z.number().int().positive().optional(),
    year: z.number().int().optional(),
    cover: z.string().optional(),
    coverAlt: z.string().optional(),
    poster: z.string().optional(),
    inGallery: z.boolean().default(true),
    screenshots: z
      .array(
        z.object({
          file: z
            .string()
            .regex(
              /^(?:[a-z0-9-]+\.webp|\/media\/[a-f0-9-]{36}\.(?:webp|png|jpe?g|gif|avif))$/i,
            ),
          alt: z.string().trim().min(1),
          caption: z.string().trim().min(1),
        }),
      )
      .default([]),
    visual: z.enum(["audit", "knowledge", "portfolio"]).optional(),
  }),
});

const posts = defineCollection({
  loader: glob({
    base: "./src/content/posts",
    pattern: "{en,zh}/**/*.{md,mdx}",
  }),
  schema: baseSchema.extend({
    publishedAt: z.coerce.date(),
    minutes: z.number().int().positive().optional(),
  }),
});

export const collections = { projects, posts };
