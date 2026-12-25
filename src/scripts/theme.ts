// Theme toggle (click the glasses or press G), pupils that follow the
// cursor, and the random blink. Runs on every page.

import { reduce } from './motion';

const root = document.documentElement;
const avatars = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-avatar]'));

function blink(avatar: HTMLElement) {
  if (reduce) return;
  avatar.classList.remove('blink');
  void avatar.offsetWidth; // restart the animation
  avatar.classList.add('blink');
}

function toggleTheme() {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try {
    localStorage.setItem('theme', next);
  } catch {
    // Private mode or storage disabled: the toggle still works for this visit.
  }
  avatars.forEach(blink);
}

window.addEventListener(
  'keydown',
  (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    const t = e.target as HTMLElement | null;
    if (t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName))) return;
    if (e.code === 'KeyG' || e.key?.toLowerCase() === 'g') {
      e.preventDefault();
      toggleTheme();
    }
  },
  true,
);

for (const avatar of avatars) {
  const eyes = Array.from(avatar.querySelectorAll<SVGGElement>('.eye'));

  avatar.addEventListener('click', toggleTheme);
  avatar.addEventListener('animationend', () => avatar.classList.remove('blink'));
  avatar.addEventListener('pointerenter', () => blink(avatar));

  if (!reduce) {
    document.addEventListener('pointermove', (e) => {
      const r = avatar.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 400);
      const x = (dx / d) * 48 * k;
      const y = (dy / d) * 40 * k;
      eyes.forEach((g) => (g.style.transform = `translate(${x}px,${y}px)`));
    });

    // Blink every few seconds, sometimes twice.
    const loop = () => {
      setTimeout(
        () => {
          blink(avatar);
          if (Math.random() < 0.25) setTimeout(() => blink(avatar), 320);
          loop();
        },
        2500 + Math.random() * 3500,
      );
    };
    loop();
  }
}
