'use strict';
(() => {
  const one = selector => document.querySelector(selector);
  one('#year').textContent = new Date().getFullYear();
  const menu = one('#mobile-nav');
  const toggle = one('.menu-button');
  function setMenu(open) {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  toggle.addEventListener('click', () => setMenu(menu.hidden));
  document.addEventListener('click', e => {
    if (!menu.hidden && !toggle.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !menu.hidden) { setMenu(false); toggle.focus(); }
  });
  matchMedia('(min-width:761px)').addEventListener('change', () => setMenu(false));

  // Native fragment links also work without JavaScript.
  const contents = one('.contents');
  if (!contents) return;
  const links = Array.from(contents.querySelectorAll('a'));
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  const header = one('.masthead');
  let queued = false;
  function update() {
    queued = false;
    header.classList.toggle('pinned', scrollY > 12);
    const line = header.offsetHeight + Math.min(145, innerHeight * .21);
    let current = 0;
    sections.forEach((el, i) => { if (el.getBoundingClientRect().top <= line) current = i; });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 3) current = links.length - 1;
    links.forEach((link, i) => {
      if (current === i) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function queue() {
    if (!queued) { queued = true; requestAnimationFrame(update); }
  }
  window.addEventListener('scroll', queue, {passive:true});
  window.addEventListener('resize', queue);
  window.addEventListener('pageshow', queue);
  update();
})();
