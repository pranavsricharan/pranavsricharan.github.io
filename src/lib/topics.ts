/**
 * Hats double as note topics. Plain TypeScript with no Astro imports, so
 * both the content schema and browser scripts can use it.
 *
 * Order is the hero cycle order, chosen so neighbouring colours differ
 * the most: general > backend > AI > DevOps > security.
 */
export const TOPICS = ['general', 'backend', 'ai', 'devops', 'security'] as const;
export type Topic = (typeof TOPICS)[number];

/** Label on topic tags and filters. */
export const TOPIC_LABEL: Record<Topic, string> = {
  general: 'General',
  backend: 'Backend',
  ai: 'AI',
  devops: 'DevOps',
  security: 'Security',
};

/** Word on the hero hat tag. The general hat is worn as frontend. */
export const HAT_WORD: Record<Topic, string> = {
  general: 'Frontend',
  backend: 'Backend',
  ai: 'AI',
  devops: 'DevOps',
  security: 'Security',
};

export function isTopic(v: unknown): v is Topic {
  return typeof v === 'string' && (TOPICS as readonly string[]).includes(v);
}
