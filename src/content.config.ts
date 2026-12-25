import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';
import { TOPICS } from './lib/topics';

/**
 * Notes from @anotherAverageDev, one entry per Instagram post.
 *
 * Add a note by appending an object to src/data/notes.json:
 *   id        unique slug, e.g. "2026-06-why-do-ai-commit-messages-look-like-that"
 *   date      YYYY-MM-DD
 *   topic     general, backend, ai, devops, or security (see src/lib/topics.ts)
 *   title     the post's cover line
 *   summary   one sentence
 *   instagram link to the post (optional; falls back to the profile)
 *   threads   link to the Threads copy (optional)
 *   onThreads true if it was shared to Threads but you have no direct link
 *   long      link to a longer write-up (optional)
 */
const notes = defineCollection({
  loader: file('src/data/notes.json'),
  schema: z.object({
    id: z.string(),
    date: z.coerce.date(),
    topic: z.enum(TOPICS),
    title: z.string(),
    summary: z.string(),
    instagram: z.url().optional(),
    threads: z.url().optional(),
    onThreads: z.boolean().optional(),
    long: z.string().optional(),
  }),
});

export const collections = { notes };
