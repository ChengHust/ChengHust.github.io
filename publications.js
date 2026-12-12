// Both the bibliography and research pages use the keys in the downloadable file.
(() => {
  const bibURL = new URL('assets/code/Publication-List-ChengHe.bib', document.currentScript.src);
  const filters = document.querySelector('.filters');
  const entries = [...document.querySelectorAll('[data-cite]')];
  let bibliography;

  async function readBibliography() {
    const response = await fetch(bibURL);
    if (!response.ok) throw new Error('Bibliography unavailable');
    const records = new Map();
    for (const block of (await response.text()).split(/(?=^@\w+\s*\{)/m)) {
      const key = block.match(/^@\w+\s*\{([^,]+),/);
      if (key) records.set(key[1], block.trim());
    }
    return records;
  }

  function showCitation(text) {
    const dialog = document.createElement('dialog');
    dialog.setAttribute('aria-label', 'BibTeX citation');
    dialog.innerHTML = '<h2>BibTeX</h2><textarea aria-label="Citation" readonly></textarea>' +
      '<form method="dialog"><button>Close</button></form>';
    const area = dialog.querySelector('textarea');
    area.value = text;
    dialog.addEventListener('close', () => dialog.remove(), {once: true});
    document.body.append(dialog);
    dialog.showModal();
    area.select();
  }

  function addCitation(entry) {
    let links = entry.querySelector('.pub-links');
    if (!links) {
      links = document.createElement('div');
      links.className = 'pub-links';
      entry.append(links);
    }
    function downloadLink() {
      const link = document.createElement('a');
      link.href = bibURL.href;
      link.download = '';
      link.textContent = 'Download full BibTeX';
      return link;
    }
    // Browsers normally block fetch() between local files.
    if (bibURL.protocol === 'file:') {
      if (!filters) links.append(downloadLink());
      return;
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Copy BibTeX';
    button.setAttribute('aria-live', 'polite');
    links.append(button);
    button.addEventListener('click', async () => {
      let citation;
      try {
        bibliography ??= readBibliography();
        citation = (await bibliography).get(entry.dataset.cite);
        if (!citation) throw new Error('Missing citation');
      } catch {
        bibliography = null;
        button.replaceWith(downloadLink());
        return;
      }
      try {
        await navigator.clipboard.writeText(citation);
        button.textContent = 'Copied';
        setTimeout(() => { button.textContent = 'Copy BibTeX'; }, 2000);
      } catch {
        showCitation(citation);
      }
    });
  }

  entries.forEach(addCitation);
  if (!filters) return;

  const field = filters.querySelector('input');
  const year = document.querySelector('#year');
  const role = document.querySelector('#role');
  const clear = document.querySelector('#clear');
  const count = document.querySelector('#result-count');
  const categories = [...filters.querySelectorAll('[data-category]')];
  const groups = [...document.querySelectorAll('.pub-section')];
  let category = '';
  const normalize = text => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const items = entries.map(entry => {
    const authors = entry.querySelector('.pub-authors');
    const self = authors.querySelector('.pub-author-self');
    const first = authors.textContent.trim().startsWith(self.textContent);
    const equal = self.textContent.includes('#');
    const corresponding = self.textContent.includes('*');
    const roles = {first, equal, corresponding, lead: first || equal || corresponding};
    const content = [...entry.querySelectorAll('.pub-title, .pub-note, .pub-authors, .pub-meta, .pub-link-doi')];
    const search = normalize(content.map(node => node.textContent).join(' '));
    if (!entry.id) entry.id = entry.dataset.cite;
    return {entry, search, roles, year: entry.dataset.year, group: entry.closest('section').id};
  });

  const years = [...new Set(items.map(item => item.year))].sort().reverse();
  for (const value of years) year.add(new Option(value, value));

  function update() {
    const words = normalize(field.value).split(' ');
    const totals = new Map(categories.map(btn => [btn.dataset.category, 0]));
    let matches = 0;
    for (const item of items) {
      const keep = (!year.value || item.year === year.value) &&
        (!role.value || item.roles[role.value]) && words.every(word => item.search.includes(word));
      if (keep) {
        totals.set('', totals.get('') + 1);
        totals.set(item.group, totals.get(item.group) + 1);
      }
      item.entry.hidden = !keep || !!category && category !== item.group;
      if (!item.entry.hidden) matches++;
    }
    for (const btn of categories) {
      btn.setAttribute('aria-pressed', String(btn.dataset.category === category));
      btn.querySelector('span').textContent = totals.get(btn.dataset.category);
    }
    for (const group of groups) {
      const visible = group.querySelectorAll('.pub-entry:not([hidden])');
      group.hidden = !visible.length;
      group.querySelector('.pub-count').textContent = visible.length;
      const firstYear = visible[0]?.dataset.year || '';
      group.querySelector('.pub-section-heading').dataset.year = firstYear;
      const visibleYears = new Set([...visible].map(item => item.dataset.year));
      for (const marker of group.querySelectorAll('.pub-year-marker')) {
        const value = marker.textContent.trim();
        marker.hidden = value === firstYear || !visibleYears.has(value);
      }
    }
    clear.hidden = !(category || year.value || role.value || field.value);
    count.textContent = !matches ? 'No matches. Try another term or clear the filters.' :
      clear.hidden ? '* Corresponding author · # Equal contribution' :
      matches + (matches === 1 ? ' result' : ' results');
  }

  function reset() {
    category = field.value = year.value = role.value = '';
    update();
  }

  field.addEventListener('input', update);
  for (const select of [year, role]) select.addEventListener('change', update);
  for (const btn of categories) btn.addEventListener('click', () => {
    category = btn.dataset.category;
    update();
  });
  clear.addEventListener('click', () => {
    reset();
    field.focus();
  });
  function followFragment() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target?.matches('.pub-section, .pub-entry, .pub-year-marker')) return;
    reset();
    // The first visible year shares the section heading.
    (target.hidden ? target.closest('.pub-section') : target).scrollIntoView();
  }
  filters.hidden = false;
  update();
  window.addEventListener('hashchange', followFragment);
  followFragment();
})();
