const theme = document.querySelector('#theme');
const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');
const viewer = document.querySelector('#viewer');
const images = viewer.querySelector('.viewer-images');
const progress = document.querySelector('#progress');
const toTop = document.querySelector('.to-top');

function setTheme(dark) {
  document.documentElement.classList.toggle('dark', dark);
  theme.setAttribute('aria-pressed', String(dark));
  theme.firstElementChild.textContent = dark ? '☀' : '☾';
}

try {
  setTheme(localStorage.getItem('portfolio-theme') === 'dark');
} catch {
  setTheme(false);
}
theme.addEventListener('click', () => {
  const dark = !document.documentElement.classList.contains('dark');
  setTheme(dark);
  try {
    localStorage.setItem('portfolio-theme', dark ? 'dark' : 'light');
  } catch {
    // Storage may be disabled in a private browsing session.
  }
});

function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.firstElementChild.textContent = open ? '×' : '☰';
}

menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

for (const preview of document.querySelectorAll('.preview')) {
  preview.addEventListener('click', () => {
    viewer.querySelector('h2').textContent = preview.closest('article').querySelector('h3').textContent;
    const fullImages = Array.from(preview.querySelectorAll('img'), original => {
      const image = original.cloneNode();
      image.loading = 'eager';
      return image;
    });
    images.replaceChildren(...fullImages);
    viewer.showModal();
    viewer.scrollTop = 0;
  });
}
viewer.querySelector('button').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});

function updateScroll() {
  const distance = document.documentElement.scrollHeight - window.innerHeight;
  const fraction = distance > 0 ? window.scrollY / distance : 0;
  progress.style.transform = 'scaleX(' + Math.max(0, Math.min(fraction, 1)) + ')';
  toTop.hidden = window.scrollY < 450;
}
window.addEventListener('scroll', updateScroll, { passive: true });
window.addEventListener('resize', updateScroll);
window.addEventListener('load', updateScroll);
updateScroll();
