// Create the external player only after an explicit play action.
document.querySelectorAll('[data-video]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (!window.HTMLDialogElement || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const dialog = document.createElement('dialog');
    const { video, short } = link.dataset;
    const music = video === 'pc31tOfhC1g';
    const title = short || (music ? 'Thanh Dương · Oeng' : 'Cảm xúc trong tình yêu · Ôeng');
    dialog.className = short ? 'player player-short' : 'player';
    dialog.setAttribute('aria-label', title);
    dialog.innerHTML = `<div class="player-head"><h2></h2>
      <button type="button" class="round" aria-label="Đóng video" autofocus><svg class="icon" aria-hidden="true"><use href="/assets/icons.svg#x"></use></svg></button></div>
      <iframe allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
      <div class="player-foot">${music && location.pathname === '/' ? '<a href="/am-nhac/#thanh-duong">Về ca khúc</a>' : ''}
        <a href="${link.href}" target="_blank" rel="noopener noreferrer">Mở trên YouTube <svg class="icon" aria-hidden="true"><use href="/assets/icons.svg#arrow-up-right"></use></svg></a>
      </div>`;
    dialog.querySelector('h2').textContent = title;
    const frame = dialog.querySelector('iframe');
    frame.title = title;
    const offset = video === 'x0GdoyIVHPY' ? '&start=23' : '';
    frame.src = `https://www.youtube-nocookie.com/embed/${video}?autoplay=1&playsinline=1${offset}`;
    dialog.querySelector('button').onclick = () => dialog.close();
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => dialog.remove(), { once: true });
    document.body.append(dialog);
    dialog.showModal();
  });
});
