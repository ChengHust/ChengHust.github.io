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

const copyButton = document.getElementById('copy');
const statusText = document.getElementById('copy-status');
const title = document.getElementById('session-name');
copyButton.hidden = false;
copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(title.textContent.trim());
    statusText.textContent = 'Copied.';
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(title);
    selection.removeAllRanges();
    selection.addRange(range);
    statusText.textContent = 'Title selected. Use Copy on your device.';
  }
});
