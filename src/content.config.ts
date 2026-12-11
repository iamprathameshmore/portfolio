import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const mediaItem = z.object({
  type: z.enum(["image", "video", "architecture"]),
  src: z.string(),
  alt: z.string(),
  caption: z.string().optional(),
  poster: z.string().optional(),
  platform: z.enum(["website", "console", "mobile", "desktop", "backend", "other"]).optional()
});

const linkItem = z.object({
  label: z.string(),
  url: z.url(),
  kind: z.enum(["website", "web-app", "console", "android", "ios", "desktop", "video", "documentation", "repository", "other"]).default("other"),
  access: z.enum(["public", "demo", "restricted"]).default("public")
});

const technologyItem = z.object({
  name: z.string(),
  role: z.string(),
  reason: z.string().optional(),
  tradeoff: z.string().optional()
});

const platformItem = z.object({
  name: z.string(),
  purpose: z.string(),
  status: z.enum(["live", "in-development", "prototype", "planned"]).default("live")
});

const insights = defineCollection({
  loader: glob({ base: "./src/content/insights", pattern: "**/*.mdx" }),
  schema: z.object({
    title: z.string(),
    excerpt: z.string(),
    tag: z.string(),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    draft: z.boolean().default(false),
    cover: z.string().optional(),
    author: z.string().default("Strix Engineering Studio"),
    readingTime: z.string().optional()
  })
});

const caseStudies = defineCollection({
  loader: glob({ base: "./src/content/case-studies", pattern: "**/*.mdx" }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string(),
    category: z.string(),
    status: z.enum(["draft", "published"]).default("published"),
    visibility: z.enum(["public", "anonymized", "private"]).default("public"),
    client: z.string().optional(),
    engagementRole: z.string().optional(),
    cover: z.string().optional(),
    publishedAt: z.coerce.date().optional(),
    description: z.string().optional(),
    industries: z.array(z.string()).default([]),
    platforms: z.array(z.string()).default([]),
    technologies: z.array(z.string()).default([]),
    media: z.array(mediaItem).default([]),
    links: z.array(linkItem).default([])
  })
});

const products = defineCollection({
  loader: glob({ base: "./src/content/products", pattern: "**/*.mdx" }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    category: z.string(),
    status: z.string(),
    ownership: z.enum(["studio-product", "client-product", "joint-product", "experimental", "not-specified"]).default("not-specified"),
    audience: z.string().optional(),
    problem: z.string().optional(),
    url: z.url().optional(),
    logo: z.string().optional(),
    cover: z.string().optional(),
    featured: z.boolean().default(false),
    caseStudy: z.string().optional(),
    industries: z.array(z.string()).default([]),
    platforms: z.array(platformItem).default([]),
    technologies: z.array(technologyItem).default([]),
    media: z.array(mediaItem).default([]),
    links: z.array(linkItem).default([])
  })
});

export const collections = { insights, caseStudies, products };
