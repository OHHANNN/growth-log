(function () {
  'use strict';
  const root = document.documentElement;
  const store = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

  // ---------- language ----------
  const langBtns = document.querySelectorAll('.lang button');
  function setLang(l) {
    root.lang = l;
    langBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
    store('lang', l);
    labelTheme();
  }
  langBtns.forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));

  // ---------- theme ----------
  const themeBtn = document.querySelector('.theme');
  function labelTheme() {
    const dark = root.dataset.theme === 'dark';
    const en = root.lang === 'en';
    themeBtn.setAttribute('aria-label', en ? (dark ? 'Switch to light mode' : 'Switch to dark mode') : (dark ? '切換成淺色模式' : '切換成深色模式'));
    themeBtn.setAttribute('aria-pressed', String(dark));
  }
  themeBtn.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    store('theme', root.dataset.theme);
    labelTheme();
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
    let saved = null; try { saved = localStorage.getItem('theme'); } catch (err) {}
    if (!saved) { root.dataset.theme = e.matches ? 'dark' : 'light'; labelTheme(); }
  });

  // ---------- scroll: sidebar state + timeline progress ----------
  const links = [...document.querySelectorAll('.toc a[data-target]')];
  const toc = document.querySelector('.toc');
  const byId = Object.fromEntries(links.map(a => [a.dataset.target, a]));
  const sections = links.map(a => document.getElementById(a.dataset.target)).filter(Boolean);
  const timeline = document.querySelector('.timeline');
  const fill = document.querySelector('.rail-fill');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let current = null;

  function mark(id) {
    if (id === current) return;
    current = id;
    links.forEach(a => a.setAttribute('aria-current', String(a.dataset.target === id)));
    document.querySelectorAll('.entry').forEach(e => e.classList.toggle('is-current', e.id === id));
    const a = byId[id];
    if (a && toc.scrollWidth > toc.clientWidth) {
      const li = a.parentNode;
      toc.scrollTo({ left: li.offsetLeft - (toc.clientWidth - li.offsetWidth) / 2, behavior: reduce.matches ? 'auto' : 'smooth' });
    }
  }
  function onScroll() {
    const line = innerHeight * 0.35;
    let id = sections[0].id;
    for (const s of sections) if (s.getBoundingClientRect().top <= line) id = s.id;
    const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
    if (atBottom) id = sections[sections.length - 1].id;
    mark(id);
    const r = timeline.getBoundingClientRect();
    const p = atBottom ? 1 : Math.min(1, Math.max(0, (line - r.top) / r.height));
    fill.style.height = (p * 100).toFixed(2) + '%';
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  addEventListener('load', onScroll);

  // the version is written once, in the sidebar; phones show it at the page bottom
  const ver = document.querySelector('.side-foot'), pageVer = document.querySelector('.page-version');
  if (ver && pageVer) pageVer.textContent = ver.textContent;

  setLang(root.lang === 'en' ? 'en' : 'zh-Hant');
  onScroll();
})();
