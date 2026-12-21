const header = document.querySelector('.masthead');
const menu = header.querySelector('.menu');
const nav = header.querySelector('nav');
const narrow = window.matchMedia('(max-width: 850px)');

function showMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}

function matchWidth() {
  showMenu(false);
  menu.hidden = !narrow.matches;
}

header.classList.add('menu-ready');
matchWidth();
narrow.addEventListener('change', matchWidth);
menu.addEventListener('click', () => showMenu(!nav.classList.contains('open')));
nav.addEventListener('click', () => showMenu(false));
document.addEventListener('click', event => {
  if (!header.contains(event.target)) showMenu(false);
});
header.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});

function enableSwitch(id, onChange) {
  const group = document.getElementById(id);
  group.hidden = false;
  group.addEventListener('click', event => {
    const item = event.target.closest('button');
    if (!item || item.getAttribute('aria-pressed') === 'true') return;
    for (const button of group.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button === item));
    }
    onChange(item);
  });
}

const plot = document.getElementById('field');
const surfaceAlt = plot.alt;
enableSwitch('views', button => {
  const view = button.dataset.view;
  plot.src = 'assets/' + view + '.webp';
  plot.alt = view === 'surface' ? surfaceAlt :
    'Contour map on the unit square. Three positive and three negative lobes alternate between minus one and one.';
});

const body = document.querySelector('#tasks tbody');
const tasks = Array.from(body.rows);
enableSwitch('filters', button => {
  let count = 0;
  for (const task of tasks) {
    task.hidden = button.dataset.count !== 'all' && task.dataset.objectives !== button.dataset.count;
    if (!task.hidden) count++;
  }
  document.getElementById('count').textContent = count + ' of ' + tasks.length + ' tasks';
});

const column = document.getElementById('order');
const sortButton = document.getElementById('sort');
sortButton.addEventListener('click', () => {
  const next = { none: 'descending', descending: 'ascending', ascending: 'none' };
  const order = next[column.getAttribute('aria-sort')];
  column.setAttribute('aria-sort', order);
  sortButton.querySelector('span').textContent = {none:'↕', ascending:'↑', descending:'↓'}[order];
  const sorted = tasks.slice();
  if (order !== 'none') {
    const sign = order === 'ascending' ? 1 : -1;
    sorted.sort((a, b) => sign * (Number(a.dataset.variables) - Number(b.dataset.variables)));
  }
  body.append(...sorted);
});
document.getElementById('plain').hidden = true;
sortButton.hidden = false;
