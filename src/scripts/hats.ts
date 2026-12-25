// ---------- Hats ----------
// The page's second colour is the current "hat". This module owns it.
//
// - The hero tag cycles through hats while the hero is on screen, so
//   visitors see that it changes. Hovering or focusing it pauses the
//   cycle; clicking it takes manual control.
// - Hovering an interest previews that hat.
// - Picking a note topic sets the hat until the filter is cleared.
// - Leaving the hero (or having none, as on /notes/) rests on "general",
//   unless a topic filter is active.
// Each change also gives the hero square a quarter turn.

import { HAT_WORD, TOPICS, type Topic } from '../lib/topics';
import { reduce } from './motion';

const root = document.documentElement;

let lastHat = (root.dataset.hat as Topic | undefined) ?? 'general';
let filterHat: Topic | null = null;
let heroHat: Topic | null = null; // hat shown by the hero tag while the hero is in view

const square = document.querySelector<SVGElement>('.hero-art .blk');
let turns = 0;

function apply(h: Topic) {
  if (h === lastHat) return;
  lastHat = h;
  root.dataset.hat = h;
  if (square && !reduce) {
    turns += 1;
    square.style.setProperty('--turn', `${turns * 90}deg`);
  }
}

function resting(): Topic {
  return filterHat ?? heroHat ?? 'general';
}

export function previewHat(h: Topic | null) {
  apply(h ?? resting());
}

/** Set by the topic filter; null clears it. */
export function setFilterHat(h: Topic | null) {
  filterHat = h;
  apply(resting());
}

// ---------- Hero tag ----------
const hatBtn = document.querySelector<HTMLButtonElement>('[data-hat-tag]');
const hero = document.querySelector<HTMLElement>('.hero');

if (hatBtn && hero) {
  const track = hatBtn.querySelector<HTMLElement>('.hat-track')!;
  let idx = 0;
  let timer: number | undefined;
  let heroVisible = true;
  let manual = false;

  // Swap the tag's word and colour with a roll and a wipe.
  const setTag = (h: Topic) => {
    const cs = getComputedStyle(hatBtn);
    hatBtn.style.setProperty('--hat-from', cs.getPropertyValue('--pop'));
    hatBtn.style.setProperty('--hat-from-text', cs.getPropertyValue('--on-pop'));
    hatBtn.dataset.hat = h;

    const old = track.querySelector<HTMLElement>('.hat-word:not(.out)');
    const word = document.createElement('span');
    word.className = 'hat-word in';
    word.textContent = HAT_WORD[h];
    track.appendChild(word);

    if (!old) return;
    if (reduce) {
      old.remove();
      return;
    }
    old.classList.remove('in');
    old.classList.add('out');
    setTimeout(() => old.remove(), 400);
    hatBtn.classList.remove('wiping');
    void hatBtn.offsetWidth;
    hatBtn.classList.add('wiping');
  };

  hatBtn.addEventListener('animationend', (e) => {
    if (e.target !== hatBtn) return;
    hatBtn.style.removeProperty('--hat-from');
    hatBtn.classList.remove('wiping');
  });

  const show = (i: number) => {
    idx = (i + TOPICS.length) % TOPICS.length;
    setTag(TOPICS[idx]);
    heroHat = heroVisible || manual ? TOPICS[idx] : null;
    apply(resting());
  };
  const start = () => {
    if (reduce || timer || manual || !heroVisible) return;
    timer = window.setInterval(() => show(idx + 1), 3200);
  };
  const stop = () => {
    clearInterval(timer);
    timer = undefined;
  };

  hatBtn.addEventListener('click', () => {
    manual = true;
    stop();
    show(idx + 1);
  });
  hatBtn.addEventListener('mouseenter', stop);
  hatBtn.addEventListener('mouseleave', start);
  hatBtn.addEventListener('focus', stop);
  hatBtn.addEventListener('blur', start);

  new IntersectionObserver(
    (entries) => {
      heroVisible = entries[0].isIntersecting;
      if (heroVisible) start();
      else stop();
      heroHat = heroVisible || manual ? TOPICS[idx] : null;
      apply(resting());
    },
    { threshold: 0.35 },
  ).observe(hero);

  heroHat = TOPICS[idx];
  start();
}

// ---------- Interests ----------
document.querySelectorAll<HTMLElement>('.interests li[data-hat]').forEach((li) => {
  li.addEventListener('mouseenter', () => previewHat(li.dataset.hat as Topic));
  li.addEventListener('mouseleave', () => previewHat(null));
});
