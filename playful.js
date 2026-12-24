'use strict';
(() => {
  const root = document.documentElement;
  const progress = document.querySelector('#motion-progress');
  const scheduleProgress = (() => {
    let pending = false;
    return () => {
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => {
        const range = root.scrollHeight - window.innerHeight;
        const amount = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
        root.style.setProperty('--page-progress', amount.toFixed(4));
        pending = false;
      });
    };
  })();
  if (progress) {
    scheduleProgress();
    window.addEventListener('scroll', scheduleProgress, { passive: true });
    window.addEventListener('resize', scheduleProgress, { passive: true });
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  if (reduceMotion.matches || !finePointer.matches) return;

  const stage = document.querySelector('.hero-stage');
  const sticker = document.querySelector('.joy-sticker');
  if (stage && sticker) {
    stage.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      const box = stage.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - .5;
      const y = (event.clientY - box.top) / box.height - .5;
      sticker.style.translate = `${(-x * 10).toFixed(1)}px ${(-y * 8).toFixed(1)}px`;
    }, { passive: true });
    stage.addEventListener('pointerleave', () => { sticker.style.translate = '0px 0px'; });
  }

  document.querySelectorAll('.project-card').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      const box = card.getBoundingClientRect();
      const x = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
      const y = Math.min(1, Math.max(0, (event.clientY - box.top) / box.height));
      card.style.setProperty('--tilt-x', `${((x - .5) * 3.4).toFixed(2)}deg`);
      card.style.setProperty('--tilt-y', `${((.5 - y) * 2.4).toFixed(2)}deg`);
      card.style.setProperty('--spot-x', `${(x * 100).toFixed(1)}%`);
      card.style.setProperty('--spot-y', `${(y * 100).toFixed(1)}%`);
      card.classList.add('is-tilting');
    }, { passive: true });
    const reset = () => {
      card.classList.remove('is-tilting');
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
    };
    card.addEventListener('pointerleave', reset);
    card.addEventListener('pointerdown', reset, { passive: true });
  });
})();
