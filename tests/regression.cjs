// Browser regression checks for the built site.
// Usage: npm run build && npm run preview, then
//        npm run test:site            (local preview)
//        npm run test:site -- https://pranavsricharan.github.io   (live)
// Needs Google Chrome at /usr/bin/google-chrome.
const { chromium } = require('playwright-core');
const BASE = process.argv[2] || 'http://localhost:4321';
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  let fails = 0;
  const ok = (name, cond, extra = '') => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra ? '  ' + extra : '')); };
  const newPage = async (opts = {}) => {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 }, ...opts });
    p.errs = [];
    p.on('pageerror', e => p.errs.push(e.message));
    // The 404 page's own status is logged as a console error; that's expected.
    p.on('console', m => { if (m.type() === 'error' && !/status of 404/.test(m.text())) p.errs.push(m.text()); });
    // Instant scrolling, re-applied on every load, so measurements aren't taken mid-scroll.
    p.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.scrollBehavior = 'auto'; }));
    return p;
  };
  const vis = p => p.evaluate(() => [...document.querySelectorAll('.note')].filter(n => n.offsetParent !== null).length);

  // ---------- Homepage ----------
  const p = await newPage();
  await p.goto(BASE + '/');
  await p.evaluate(() => localStorage.setItem('theme', 'light'));
  await p.reload(); await p.waitForTimeout(700);
  await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
  const th = () => p.evaluate(() => document.documentElement.dataset.theme);

  await p.keyboard.press('g'); ok('home: G toggles theme', (await th()) === 'dark');
  await p.click('[data-avatar]'); ok('home: avatar click toggles theme', (await th()) === 'light');
  await p.reload(); await p.waitForTimeout(300);
  ok('home: theme persists across reload', (await th()) === 'light');

  await p.mouse.move(5, 890);
  const seq = [await p.evaluate(() => document.documentElement.dataset.hat)];
  for (let i = 0; i < 4; i++) { await p.click('[data-hat-tag]'); await p.mouse.move(5, 890); await p.waitForTimeout(600); seq.push(await p.evaluate(() => document.documentElement.dataset.hat)); }
  ok('home: hat order', seq.join('>') === 'general>backend>ai>devops>security', seq.join('>'));
  for (let i = 0; i < 8; i++) await p.click('[data-hat-tag]');
  await p.waitForTimeout(700);
  ok('home: no stray hat words', (await p.evaluate(() => document.querySelectorAll('.hat-word').length)) === 1);

  await p.reload(); await p.waitForTimeout(300); await p.mouse.move(5, 890);
  await p.waitForTimeout(3500);
  ok('home: hat auto-cycles', (await p.evaluate(() => document.documentElement.dataset.hat)) === 'backend');

  const turn = () => p.evaluate(() => getComputedStyle(document.querySelector('.hero-art .blk')).getPropertyValue('--turn'));
  const t0 = await turn(); await p.click('[data-hat-tag]'); await p.mouse.move(5, 890); await p.waitForTimeout(700);
  ok('home: square turns on hat change', t0 !== (await turn()));

  const inStep = await p.evaluate(() => new Promise(res => {
    const a = document.querySelector('.hero-art .blk'), c = document.querySelector('.corner-art .qc');
    let same = true, n = 0; document.querySelector('[data-hat-tag]').click();
    (function t() { if (getComputedStyle(a).fill !== getComputedStyle(c).fill) same = false; if (++n < 40) requestAnimationFrame(t); else res(same); })();
  }));
  ok('home: shapes change colour in step', inStep);

  await p.evaluate(() => document.querySelector('.interests').scrollIntoView({ block: 'center' })); await p.waitForTimeout(300);
  await p.hover('.interests li[data-hat="security"]'); await p.waitForTimeout(100);
  ok('home: interest hover previews hat', (await p.evaluate(() => document.documentElement.dataset.hat)) === 'security');
  await p.mouse.move(5, 5);

  ok('home: shows latest 5 notes', (await vis(p)) === 5, String(await vis(p)));
  const homeDates = await p.evaluate(() => [...document.querySelectorAll('.note time')].map(t => t.getAttribute('datetime')));
  ok('home: newest first', homeDates.every((d, i) => !i || homeDates[i - 1] >= d) && homeDates[0] === '2026-06-22', homeDates[0]);
  ok('home: no topic filter', (await p.$('[data-topic-filter]')) === null);
  ok('home: "All 21 notes" links to /notes/', (await p.evaluate(() => { const a = document.querySelector('a.more'); return a && a.getAttribute('href') === '/notes/' && /All 21 notes/.test(a.textContent); })));
  ok('home: notes stay text-only', (await p.$$('.note .cover')).length === 0 && (await p.$$('.note--cover')).length === 0);
  ok('home: AI note links to Threads', await p.evaluate(() => /Threads/.test(document.querySelector('.note[data-hat="ai"] .src').textContent)));

  const probe = () => p.evaluate(async () => {
    const s = document.getElementById('elsewhere');
    scrollTo(0, s.getBoundingClientRect().top + scrollY - innerHeight / 2 + s.offsetHeight / 2);
    await new Promise(r => setTimeout(r, 500));
    const top = s.getBoundingClientRect().top;
    return [...document.querySelectorAll('.corner-art [data-speed]')].map(el => Math.round(el.getBoundingClientRect().top - top));
  });
  const e1 = await probe(); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300); const e2 = await probe();
  ok('home: Elsewhere shapes stable', e1.every((v, i) => Math.abs(v - e2[i]) <= 1), `${e1} vs ${e2}`);

  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(250);
  const pos = () => p.evaluate(() => [...document.querySelectorAll('.hero-art [data-speed]')].map(el => Math.round(el.getBoundingClientRect().top)));
  const h0 = await pos(); await p.evaluate(() => scrollTo(0, 300)); await p.waitForTimeout(300); const h1 = await pos();
  ok('home: hero parallax active', new Set(h0.map((v, i) => h1[i] - v + 300)).size > 1);

  await p.evaluate(() => document.getElementById('notes').scrollIntoView({ block: 'center' })); await p.waitForTimeout(400);
  ok('home: nav highlights Notes in view', await p.evaluate(() => document.querySelector('.masthead nav a.active')?.textContent === 'Notes'));
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(200);
  await p.keyboard.press('Tab');
  const focus = await p.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle !== 'none' && cs.outlineWidth !== '0px'; });
  ok('home: focus outline visible', focus);
  await p.screenshot({ path: '/tmp/a-home.png' });
  ok('home: no script errors', p.errs.length === 0, p.errs.join(' | '));

  // ---------- Archive ----------
  const a = await newPage();
  await a.goto(BASE + '/notes/'); await a.waitForTimeout(600);
  ok('notes: all 21 listed', (await vis(a)) === 21);
  const years = await a.evaluate(() => [...document.querySelectorAll('.year h2')].map(h => h.textContent.trim()));
  ok('notes: grouped by year, newest first', years.join(',') === '2026,2024,2023,2022,2021', years.join(','));
  ok('notes: masthead marks Notes current', await a.evaluate(() => { const l = document.querySelector('.masthead nav a[aria-current="page"]'); return l && l.textContent === 'Notes' && l.classList.contains('active'); }));
  ok('notes: About link goes to homepage', await a.evaluate(() => document.querySelector('.masthead nav a').getAttribute('href') === '/#about'));
  const counts = {};
  for (const t of ['general', 'backend', 'ai', 'devops', 'security']) { await a.click(`.topic[data-hat="${t}"]`); await a.waitForTimeout(100); counts[t] = await vis(a); }
  ok('notes: filter counts', JSON.stringify(counts) === JSON.stringify({ general: 4, backend: 6, ai: 1, devops: 8, security: 2 }), JSON.stringify(counts));
  ok('notes: URL tracks topic', new URL(a.url()).searchParams.get('topic') === 'security', a.url());
  ok('notes: page hat follows filter', (await a.evaluate(() => document.documentElement.dataset.hat)) === 'security');
  ok('notes: empty years hidden', (await a.evaluate(() => [...document.querySelectorAll('.year')].filter(y => !y.hidden).map(y => y.querySelector('h2').textContent).join(','))) === '2024,2023');
  ok('notes: status text', (await a.textContent('[data-filter-status]')).trim() === '2 notes');
  await a.screenshot({ path: '/tmp/a-notes-security.png' });
  await a.click('.topics .topic:not([data-hat])'); await a.waitForTimeout(100);
  ok('notes: All restores list and URL', (await vis(a)) === 21 && !new URL(a.url()).searchParams.has('topic'));
  ok('notes: page hat back to general', (await a.evaluate(() => document.documentElement.dataset.hat)) === 'general');
  await a.keyboard.press('g'); ok('notes: G toggles theme', (await a.evaluate(() => document.documentElement.dataset.theme)) === 'dark');
  await a.keyboard.press('g');
  const links = await a.evaluate(() => [...document.querySelectorAll('.note h3 a')].map(x => x.href));
  ok('notes: every note links to its own post', links.length === 21 && new Set(links).size === 21 && links.every(h => /^https:\/\/www\.instagram\.com\/p\/[\w-]+\/$/.test(h)));
  await a.evaluate(() => document.querySelectorAll('.note .cover img').forEach(i => { i.loading = 'eager'; }));
  await a.waitForFunction(() => [...document.querySelectorAll('.note .cover img')].every(i => i.complete), null, { timeout: 10000 }).catch(() => {});
  const cv = await a.evaluate(() => [...document.querySelectorAll('.note')].map(n => {
    const c = n.querySelector('.cover'), i = c && c.querySelector('img'), t = n.querySelector('.note-body');
    const cr = c && c.getBoundingClientRect(), nr = n.getBoundingClientRect(), tr = t && t.getBoundingClientRect();
    return { ok: !!(i && i.complete && i.naturalWidth > 0), right: !!(cr && tr && cr.left >= tr.right && cr.right <= nr.right + .5),
      size: cr ? Math.round(cr.width) : 0, links: !!(t && t.querySelector('.src')), framed: c ? getComputedStyle(c).borderTopWidth === '1px' : false };
  }));
  ok('notes: every note has a loaded cover', cv.length === 21 && cv.every(x => x.ok));
  ok('notes: cover on the right, inside the row', cv.every(x => x.right && x.size === 96), JSON.stringify(cv.find(x => !x.right || x.size !== 96) || ''));
  ok('notes: covers framed', cv.every(x => x.framed));
  ok('notes: links sit under the text', cv.every(x => x.links));
  ok('notes: no script errors', a.errs.length === 0, a.errs.join(' | '));

  const d = await newPage();
  await d.goto(BASE + '/notes/?topic=devops'); await d.waitForTimeout(500);
  ok('notes: ?topic= deep link', (await vis(d)) === 8 && (await d.evaluate(() => document.querySelector('.topic[data-hat="devops"]').getAttribute('aria-pressed'))) === 'true');
  await d.goto(BASE + '/notes/?topic=bogus'); await d.waitForTimeout(400);
  ok('notes: bad ?topic= ignored', (await vis(d)) === 21);
  ok('notes: deep link no errors', d.errs.length === 0, d.errs.join(' | '));

  // ---------- 404 ----------
  const n = await newPage();
  const r = await n.goto(BASE + '/nope'); await n.waitForTimeout(300);
  ok('404: status and page', r.status() === 404 && /not/i.test(await n.textContent('h1')));
  ok('404: no nav link marked current', (await n.$('.masthead nav a.active')) === null);
  ok('404: no script errors', n.errs.length === 0, n.errs.join(' | '));

  // ---------- Reduced motion ----------
  const rm = await newPage({ reducedMotion: 'reduce' });
  await rm.goto(BASE + '/'); await rm.waitForTimeout(3600);
  ok('reduced motion: no cycling', (await rm.evaluate(() => document.documentElement.dataset.hat)) === 'general');

  // ---------- Widths, both pages, both themes ----------
  for (const path of ['/', '/notes/']) for (const w of [360, 390, 600, 820, 1024, 1440]) {
    const m = await newPage({ viewport: { width: w, height: 800 } });
    await m.goto(BASE + path); await m.waitForTimeout(350);
    const sw = await m.evaluate(() => document.documentElement.scrollWidth);
    ok(`${path} no overflow at ${w}`, sw === w, String(sw));
    if (w === 390) await m.screenshot({ path: `/tmp/a-${path === '/' ? 'home' : 'notes'}-390.png` });
    await m.close();
  }
  const dk = await newPage();
  await dk.goto(BASE + '/notes/'); await dk.evaluate(() => localStorage.setItem('theme', 'dark')); await dk.reload(); await dk.waitForTimeout(600);
  await dk.screenshot({ path: '/tmp/a-notes-dark.png' });

  console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED');
  await b.close();
  process.exit(fails ? 1 : 0);
})();
