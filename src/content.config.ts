import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const sharedFields = z.object({
  title: z.string().min(1),
  summary: z.string().min(1),
  date: z.iso.date(),
  tags: z.array(z.string()).default([]),
  draft: z.boolean().default(false),
});

const blog = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/blog' }),
  schema: sharedFields,
});

const notes = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/notes' }),
  schema: sharedFields,
});

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: ({ image }) => sharedFields.extend({
    status: z.enum(['进行中', '已完成']),
    repo: z.url({ protocol: /^https?$/ }).optional(),
    demo: z.url({ protocol: /^https?$/ }).optional(),
    cover: image().optional(),
    coverAlt: z.string().min(1).optional(),
  }).refine(({ cover, coverAlt }) => Boolean(cover) === Boolean(coverAlt), {
    message: '请同时填写 cover 和 coverAlt，或同时省略两者。',
    path: ['coverAlt'],
  }),
});

export const collections = { blog, notes, projects };
