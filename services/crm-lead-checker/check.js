'use strict';
(() => {
  const home = 'https://arshadalilegharigithubio.vercel.app';
  if (location.hostname === 'arshadalileghari.github.io') {
    location.replace(home + '/services/crm-lead-checker/');
    return;
  }
  if (window.top !== window.self) {
    document.documentElement.inert = true;
    return;
  }

  // Compare opaque IDs as strings. Keep row counts on both sides of the join.
  function parse(text, source) {
    if (text.length > 1200000) throw Error(source + ' exceeds the size limit. Try a smaller export.');
    const counts = new Map();
    let size = 0;
    const lines = text.split(/\r\n?|\n/);
    for (let i = 0; i < lines.length; i++) {
      const key = lines[i].trim();
      if (!key) continue;
      if (/^(?:(?:submission|form|source|lead|record)[_ -]?)?id$/i.test(key)) {
        throw Error(source + ', line ' + (i+1) + ' looks like a column heading. Remove headings and paste IDs only.');
      }
      if (!/^[A-Za-z0-9_][A-Za-z0-9_.:-]{0,95}$/.test(key)) {
        throw Error(source + ', line ' + (i+1) + ' needs a single ID. Start with a letter, digit or underscore. Use only A–Z, a–z, digits, underscores, periods, colons and hyphens. Maximum 96 characters.');
      }
      if (++size > 10000) throw Error(source + ' has more than 10,000 rows. Choose a shorter period on both sides.');
      counts.set(key, 1 + (counts.get(key) || 0));
    }
    return { counts, size };
  }
  function compare(a, b) {
    const ids = new Set([...a.counts.keys(), ...b.counts.keys()]);
    const totals = { match:0, missing:0, repeat:0, extra:0 };
    const flagged = [];
    for (const id of ids) {
      const form = a.counts.get(id) || 0, crm = b.counts.get(id) || 0;
      const kind = !crm ? 'missing' : !form ? 'extra' : form > 1 || crm > 1 ? 'repeat' : 'match';
      totals[kind]++;
      if (kind !== 'match') flagged.push({id, form, crm, kind});
    }
    return {totals, flagged, size:ids.size, forms:a.size, crm:b.size};
  }
  const labels = {missing:'Missing in CRM', repeat:'Repeated', extra:'CRM only'};
  const advice = {
    missing:'Check export filters and sync delay. Look for this ID in failed runs before replaying anything.',
    repeat:'Check which side repeated the ID. Compare retry logs and record history before merging anything.',
    extra:'Check the form, time zone and export dates. This may belong to another source or period.'
  };
  function csv(rows) {
    // IDs already have a strict allowlist. No cell can start with a formula character.
    return 'Submission ID,Form rows,CRM rows,Review reason\r\n' +
      rows.map(r => [r.id, r.form, r.crm, labels[r.kind]].join(',')).join('\r\n') + '\r\n';
  }

  const get = id => document.getElementById(id);
  const left = get('forms'), right = get('crm'), empty = get('empty'), panel = get('report');
  let report = null, sample = true, page = 0;
  const pageSize = 8;
  function paginate() {
    const list = get('rows');
    list.replaceChildren();
    const start = page * pageSize;
    const items = report.flagged.slice(start, start + pageSize);
    for (const item of items) {
      const row = document.createElement('tr');
      for (const value of [item.id, item.form, item.crm, labels[item.kind]]) {
        const cell = document.createElement('td');
        cell.textContent = String(value);
        row.append(cell);
      }
      row.lastChild.className = item.kind;
      list.append(row);
    }
    get('range').textContent = (start+1) + '–' + (start+items.length) + ' of ' + report.flagged.length;
    get('prev').disabled = !page;
    get('next').disabled = start + items.length >= report.flagged.length;
    get('pages').hidden = report.flagged.length <= pageSize;
  }
  function invalidate() {
    report = null;
    get('summary').value = '';
    page = 0;
    panel.hidden = true;
    get('rows').replaceChildren();
    get('note').textContent = '';
    get('error').textContent = '';
    get('error').hidden = true;
    get('emptyWrap').hidden = !!right.value.trim();
    if (right.value.trim()) empty.checked = false;
    get('sample').hidden = !sample;
    get('start').hidden = !sample;
    get('clear').hidden = sample;
    get('demo').hidden = sample || !!(left.value || right.value || empty.checked);
    left.readOnly = right.readOnly = sample;
    get('run').hidden = sample;
  }
  function run(scroll) {
    invalidate();
    try {
      const a = parse(left.value,'Form list'), b = parse(right.value,'CRM list');
      if (!a.size) throw Error('Paste at least one form submission ID to check.');
      if (!b.size && !empty.checked) throw Error('Paste the CRM IDs, or confirm that the CRM export has no rows.');
      report = compare(a,b);
    } catch (e) {
      get('error').textContent = e.message;
      get('error').hidden = false;
      if (scroll) get('error').focus();
      return;
    }
    const {totals, flagged, size, forms, crm} = report;
    for (const k in totals) get(k).textContent = totals[k];
    get('stats').textContent = forms + ' form ' + (forms === 1 ? 'row' : 'rows') + '  /  ' + crm + ' CRM ' + (crm === 1 ? 'row' : 'rows');
    get('status').textContent = flagged.length ? flagged.length + (flagged.length === 1 ? ' ID needs' : ' IDs need') + ' review' : 'Every ID matches once';
    get('intro').textContent = sample ? 'F-204 is missing. F-205 appears twice in the CRM. The totals looked fine.' :
      size + (size === 1 ? ' distinct ID. ' : ' distinct IDs. ') + (flagged.length ? 'Each ID appears in one group. IDs found on only one side go there first.' : 'Owner assignment and sales alerts still need a separate check.');
    get('exceptions').hidden = get('export').hidden = !flagged.length;
    if (flagged.length) paginate();
    const tips = get('tips');
    tips.replaceChildren();
    for (const k of Object.keys(advice)) if (totals[k]) {
      const p = document.createElement('p');
      const b = document.createElement('strong');
      b.textContent = labels[k] + '. ';
      p.append(b, advice[k]);
      tips.append(p);
    }
    get('summary').value = (sample ? 'Fictional example. ' : '') + 'Form to CRM check. ' + forms + ' form rows, ' + crm +
      ' CRM rows. ' + totals.match + ' one-to-one IDs, ' + totals.missing + ' missing in CRM, ' +
      totals.repeat + ' repeated across matched IDs, ' + totals.extra + ' CRM-only IDs. Verify the export window and sync logs before making changes.';
    panel.hidden = false;
    if (scroll) get('status').focus();
  }
  function reset(focus) {
    sample = false;
    left.value = right.value = get('summary').value = '';
    empty.checked = false;
    invalidate();
    if (focus) left.focus();
  }
  function demo() {
    sample = true;
    left.value = 'F-201\nF-202\nF-203\nF-204\nF-205\nF-206';
    right.value = 'F-201\nF-202\nF-203\nF-205\nF-205\nF-206';
    run(false);
  }
  get('demo').onclick = demo;
  get('start').onclick = get('clear').onclick = () => reset(true);
  get('run').onclick = () => run(true);
  for (const control of [left,right,empty]) control.addEventListener('input',invalidate);
  get('prev').onclick = () => { page--; paginate(); };
  get('next').onclick = () => { page++; paginate(); };
  get('copy').onclick = async () => {
    const field = get('summary');
    try {
      await navigator.clipboard.writeText(field.value);
      get('note').textContent = 'Counts copied. No IDs included.';
    } catch {
      field.closest('details').open = true;
      field.focus();
      field.select();
      get('note').textContent = 'Select Copy on your device to copy the counts.';
    }
  };
  get('export').onclick = () => {
    if (!report || !report.flagged.length) return;
    const blob = new Blob([csv(report.flagged)], {type:'text/csv;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = sample ? 'example-review.csv' : 'crm-id-review.csv';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  };
  window.addEventListener('pagehide', () => reset(false));
  window.addEventListener('pageshow', e => { if (e.persisted) demo(); });
  demo();
  get('workbench').hidden = false;
  get('loading').hidden = true;
})();
