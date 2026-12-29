'use strict';
// The links and article content are plain HTML. Filtering is optional.
(() => {
  const filters = document.querySelector('.library-filters');
  if (filters) {
    const buttons = Array.from(filters.querySelectorAll('button'));
    const cards = Array.from(document.querySelectorAll('.guide-tile[data-category]'));
    const count = document.querySelector('#library-count');
    function choose(button) {
      const topic = button.dataset.topic;
      let matches = 0;
      for (const card of cards) {
        card.hidden = Boolean(topic) && card.dataset.category !== topic;
        if (!card.hidden) matches++;
      }
      for (const b of buttons) b.setAttribute('aria-pressed', String(b === button));
      count.textContent = matches + (matches === 1 ? ' guide' : ' guides');
    }
    for (const b of buttons) b.addEventListener('click', () => choose(b));
    choose(buttons[0]);
    filters.hidden = false;
  }
  const checklist = document.querySelector('.guide-page #checks .paper-list');
  if (!checklist || !window.URL?.createObjectURL) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'worksheet';
  button.textContent = 'Download checklist (CSV)';
  button.addEventListener('click', () => {
    const source = document.querySelector('link[rel="canonical"]').href;
    const rows = [['Check', 'Status', 'Owner', 'Notes', 'Guide']];
    for (const label of checklist.querySelectorAll('label')) {
      const item = label.textContent.replace(/\s+/g, ' ').trim();
      rows.push([item, label.querySelector('input').checked ? 'Checked' : 'To check', '', '', source]);
    }
    const cell = s => '"' + s.replace(/^([=+@-])/, "'$1").replace(/"/g, '""') + '"';
    const csv = rows.map(row => row.map(cell).join(',')).join('\r\n') + '\r\n';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }));
    a.download = new URL(source).pathname.split('/').filter(Boolean).pop() + '-checklist.csv';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  });
  checklist.after(button);
})();
