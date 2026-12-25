// Shapes drift with scroll. Each [data-speed] shape moves by
// speed x (its distance from the viewport centre), so shapes at
// different speeds separate into layers as you scroll.
// The Fig. 1 band works differently: its shapes hold their places
// while the band is in the middle of the screen, then slide in from
// and out to their speed's direction near the top and bottom edges.

import { reduce } from './motion';

interface Layer {
  el: HTMLElement | SVGElement;
  speed: number;
  band: boolean;
  y: number;
  centre: number;
}

const els = Array.from(document.querySelectorAll<HTMLElement | SVGElement>('[data-speed]'));

if (!reduce && els.length) {
  const layers: Layer[] = els.map((el) => ({
    el,
    speed: parseFloat(el.dataset.speed ?? '0'),
    band: !!el.closest('.shape-band'),
    y: 0,
    centre: 0,
  }));

  const measure = () => {
    for (const l of layers) {
      const r = l.el.getBoundingClientRect();
      // Remove the current offset so the measurement doesn't feed back into itself.
      l.centre = r.top + r.height / 2 + scrollY - l.y;
    }
  };

  const HOLD = 0.2; // band holds still within 20% of the viewport height of the centre
  const RAMP = 0.3; // then reaches full offset over the next 30%
  const bandOffset = (d: number, speed: number) => {
    const excess = Math.max(0, Math.abs(d) - innerHeight * HOLD);
    const t = Math.min(1, excess / (innerHeight * RAMP));
    return Math.sign(d) * speed * 600 * t * t; // eases out of the hold
  };

  const update = () => {
    const mid = scrollY + innerHeight / 2;
    for (const l of layers) {
      const d = mid - l.centre;
      const y = l.band ? bandOffset(d, l.speed) : Math.max(-80, Math.min(80, d * l.speed));
      if (Math.abs(y - l.y) < 0.5) continue;
      l.y = y;
      l.el.style.setProperty('--py', `${y.toFixed(1)}px`);
    }
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      update();
      ticking = false;
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => {
    measure();
    onScroll();
  });
  window.addEventListener('load', () => {
    measure();
    update();
  });

  // Re-measure whenever the page height changes (filtering notes, fonts
  // loading). Otherwise shapes below the change keep their old positions.
  let lastH = 0;
  new ResizeObserver(() => {
    const h = document.body.offsetHeight;
    if (h === lastH) return;
    lastH = h;
    measure();
    update();
  }).observe(document.body);

  measure();
  update();
}
