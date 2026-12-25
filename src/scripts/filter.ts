// Topic filter for a notes list. Clicking a topic shows only that topic's
// notes and sets the page hat to match.
//
// Options come from data attributes on the filter group:
//   data-topic-filter       marks the group of topic buttons
//   data-sync-url           (archive only) keep ?topic= in the URL, so a
//                           filtered view can be linked and survives reload
// Notes are any .note[data-hat]. Year groups (.year) hide when empty.

import { isTopic, type Topic } from '../lib/topics';
import { setFilterHat } from './hats';

const group = document.querySelector<HTMLElement>('[data-topic-filter]');

if (group) {
  const buttons = Array.from(group.querySelectorAll<HTMLButtonElement>('.topic'));
  const notes = Array.from(document.querySelectorAll<HTMLElement>('.note[data-hat]'));
  const years = Array.from(document.querySelectorAll<HTMLElement>('.year'));
  const empty = document.querySelector<HTMLElement>('[data-filter-empty]');
  const status = document.querySelector<HTMLElement>('[data-filter-status]');
  const syncUrl = group.hasAttribute('data-sync-url');

  const select = (t: Topic | null, { push = false } = {}) => {
    buttons.forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.hat ?? null) === t)));
    let shown = 0;
    for (const n of notes) {
      const hide = t !== null && n.dataset.hat !== t;
      n.hidden = hide;
      if (!hide) shown += 1;
    }
    for (const y of years) y.hidden = !y.querySelector('.note:not([hidden])');
    if (empty) empty.hidden = shown > 0;
    if (status) status.textContent = `${shown} ${shown === 1 ? 'note' : 'notes'}`;
    setFilterHat(t);

    if (syncUrl && push) {
      const url = new URL(location.href);
      if (t) url.searchParams.set('topic', t);
      else url.searchParams.delete('topic');
      history.replaceState(null, '', url);
    }
  };

  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      const t = b.dataset.hat;
      select(isTopic(t) ? t : null, { push: true });
    }),
  );

  if (syncUrl) {
    const t = new URL(location.href).searchParams.get('topic');
    if (isTopic(t) && buttons.some((b) => b.dataset.hat === t)) select(t);
  }
}
