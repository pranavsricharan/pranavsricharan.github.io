// Highlight the nav link for the section in view (homepage only).
// On /notes/ the Notes link is marked current in the HTML instead.

const sections = Array.from(document.querySelectorAll<HTMLElement>('section.block[id]'));
const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.masthead nav a'));

const idOf = (a: HTMLAnchorElement) => a.dataset.section ?? a.hash.slice(1);

if (sections.length && !links.some((a) => a.getAttribute('aria-current') === 'page')) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        links.forEach((a) => a.classList.toggle('active', idOf(a) === en.target.id));
      }
    },
    { rootMargin: '-40% 0px -55% 0px' },
  );
  sections.forEach((s) => io.observe(s));
}
