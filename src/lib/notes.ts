import { getCollection, type CollectionEntry } from 'astro:content';

export { TOPICS, TOPIC_LABEL, HAT_WORD, type Topic } from './topics';

export type Note = CollectionEntry<'notes'>;

export const SITE = {
  name: 'Pranav Sricharan Anand',
  handle: 'anotherAverageDev',
  instagram: 'https://instagram.com/anotherAverageDev',
  threads: 'https://www.threads.net/@anotheraveragedev',
  github: 'https://github.com/pranavsricharan',
  linkedin: 'https://linkedin.com/in/pranavsricharan',
};

/** All notes, newest first. getCollection() order is not guaranteed. */
export async function getNotes(): Promise<Note[]> {
  const notes = await getCollection('notes');
  return notes.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** Where a note's title links: the post if known, else the profile. */
export function noteHref(n: Note): string {
  return n.data.long ?? n.data.instagram ?? SITE.instagram;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "08 Sep 2023". Fixed format in UTC, so the output doesn't depend on the build machine's locale. */
export function formatDate(d: Date): string {
  return `${String(d.getUTCDate()).padStart(2, '0')} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}
