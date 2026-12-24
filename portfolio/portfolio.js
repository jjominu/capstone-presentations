const theme = document.querySelector('#theme');
const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');
const viewer = document.querySelector('#viewer');
const images = viewer.querySelector('.viewer-images');
const details = viewer.querySelector('.viewer-details');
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

function openProject(project, imagesFirst) {
  viewer.querySelector('h2').textContent = project.querySelector('h3').textContent;
  const heading = document.createElement('h3');
  heading.textContent = '사용 기술';
  const content = project.querySelectorAll('.project-body p, .deck-link');
  details.replaceChildren(
    heading,
    project.querySelector('.stack').cloneNode(true),
    ...Array.from(content, element => element.cloneNode(true))
  );
  const notes = project.querySelector('.notes');
  if (notes) {
    const section = document.createElement('section');
    section.className = 'viewer-notes';
    section.append(notes.content.cloneNode(true));
    details.append(section);
  }
  const gallery = project.querySelector('template[data-gallery]');
  const originals = [...project.querySelectorAll('.preview img')];
  if (gallery) originals.push(...gallery.content.querySelectorAll('img'));
  images.dataset.layout = gallery?.dataset.gallery || '';
  const fullImages = originals.map(original => {
    const image = original.cloneNode();
    image.loading = 'eager';
    if (!gallery) return image;
    const link = document.createElement('a');
    link.href = image.getAttribute('src');
    link.target = '_blank';
    link.rel = 'noopener';
    link.setAttribute('aria-label', image.alt + ' 원본 보기 (새 탭)');
    const caption = document.createElement('span');
    caption.textContent = image.alt;
    link.append(image, caption);
    return link;
  });
  images.replaceChildren(...fullImages);
  if (imagesFirst) viewer.append(details);
  else viewer.append(images);
  if (!viewer.open) viewer.showModal();
  viewer.scrollTop = 0;
}

for (const project of document.querySelectorAll('.project')) {
  project.querySelector('.preview').addEventListener('click', () => openProject(project, true));
  project.querySelector('.show-project').addEventListener('click', () => openProject(project, false));
}
viewer.querySelector('button').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});

// Open a project directly from a shared link such as #project-runtodo.
function openFromHash() {
  const project = document.getElementById(location.hash.slice(1));
  if (project?.matches('.project')) openProject(project, false);
}
window.addEventListener('hashchange', openFromHash);
openFromHash();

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
