const works = document.getElementById('works');
const controls = document.querySelector('.gallery-buttons');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
controls.hidden = false;
function move(step) {
  const distance = works.children[1].offsetLeft - works.children[0].offsetLeft;
  const end = works.scrollWidth - works.clientWidth;
  const pos = works.scrollLeft;
  let next = (Math.round(pos / distance) + step) * distance;
  if (step > 0 && pos >= end - 2) next = 0;
  if (step < 0 && pos < 2) next = end;
  works.scrollTo({ left: next, behavior: reduced.matches ? 'instant' : 'smooth' });
}
controls.querySelectorAll('button').forEach((btn) => (btn.onclick = () => move(Number(btn.dataset.step))));
works.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    if (e.target === works) move(e.key === 'ArrowRight' ? 1 : -1);
    else {
      const links = [...works.querySelectorAll('a')];
      const i = links.indexOf(e.target) + (e.key === 'ArrowRight' ? 1 : -1);
      links[(i + links.length) % links.length].focus();
    }
  }
});

function showStory(hash) {
  if (!hash.startsWith('#journey-')) return;
  const story = document.getElementById(hash.slice(1));
  if (story?.tagName === 'DETAILS') {
    story.open = true;
    story.scrollIntoView({ block: 'start' });
  }
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a');
  if (a && a.origin === location.origin && a.pathname === '/' && a.hash === location.hash) showStory(a.hash);
});
addEventListener('hashchange', () => showStory(location.hash));
showStory(location.hash);
