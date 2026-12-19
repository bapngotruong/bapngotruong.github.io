(() => {
  const header = document.getElementById('site-header');
  const footer = document.getElementById('site-footer');
  const icon = (name) =>
    `<svg class="icon" aria-hidden="true"><use href="/assets/icons.svg#${name}"></use></svg>`;
  const cleanPath = location.pathname.replace(/\/index\.html$/, '/');
  if (cleanPath !== location.pathname)
    history.replaceState(history.state, '', cleanPath + location.search + location.hash);
  const link = (path, label) =>
    `<a href="${path}"${path === cleanPath ? ' aria-current="page"' : ''}>${label}</a>`;
  const services = [
    ['/thiet-ke/', 'Thiết kế theo yêu cầu'],
    ['/ao-dau/', 'Áo đấu BNT'],
    ['/font/', 'BNT Font'],
    ['/am-nhac/', 'Âm nhạc'],
    ['/livestream-dich-vu/', 'Quay & livestream'],
    ['/tu-van/', 'Tư vấn tình cảm'],
  ];
  const journeys = [
    ['badminton', 'Cầu lông'],
    ['running', 'Chạy bộ'],
    ['ironman', 'Ba môn phối hợp'],
    ['psychology', 'Tâm lý & tình cảm'],
    ['music', 'Sáng tác nhạc'],
    ['animation', 'Phim hoạt hình 3D'],
  ].map(([id, title]) => ['/#journey-' + id, title]);
  function dropdown(id, label, entries) {
    return `<div class="nav-group">
      <button type="button" aria-controls="${id}" aria-expanded="false">${label}${icon('chevron-down')}</button>
      <div class="nav-panel" id="${id}" hidden>${entries.map((row) => link(...row)).join('')}</div>
    </div>`;
  }
  const accountLabel = () => {
    try {
      const token = JSON.parse(localStorage.getItem('sb-yhwmzmyzcnbwqnlbygcd-auth-token'));
      if (token?.access_token && token.expires_at > Date.now() / 1000) return 'Tài khoản';
    } catch {
      /* Storage can be disabled in private browsing. */
    }
    return 'Đăng nhập';
  };

  if (header) {
    const main = document.querySelector('main');
    if (!main.id) main.id = 'main';
    header.outerHTML = `<a class="skip" href="#${main.id}">Đến nội dung chính</a>
    <header class="masthead">
      <div class="wrap header-row">
        <a href="/" class="brand" aria-label="Ngô Văn Trường · Trang chủ"><img src="/svg/bi-u-t-ng-ch-vi-t-t-t-blazing-red.svg" alt="" width="32" height="42">Ngô Văn Trường</a>
        <nav class="primary-nav" id="navigation" aria-label="Điều hướng chính">
          ${link('/', 'Trang chủ')}${link('/#projects', 'Dự án')}${link('/#about', 'Về mình')}
          ${dropdown('nav-journey', 'Hành trình', journeys)}${dropdown('nav-services', 'Dịch vụ', services)}
        </nav>
        <div class="header-actions">
          <a class="account-link" href="/tai-khoan/"${cleanPath === '/tai-khoan/' ? ' aria-current="page"' : ''}>${icon('user-round')}<span id="navAuth">${accountLabel()}</span></a>
          <a href="#contact" class="btn white contact-link">Liên hệ ${icon('arrow-up-right')}</a>
          <button class="nav-toggle" aria-expanded="false" aria-label="Mở menu" aria-controls="navigation">${icon('menu')}${icon('x')}</button>
        </div>
      </div>
    </header>`;
    const bar = document.querySelector('.masthead');
    const toggle = bar.querySelector('.nav-toggle');
    const panels = [...bar.querySelectorAll('.nav-group button')];
    const menu = bar.querySelector('nav');
    const narrow = matchMedia('(max-width: 1020px)');
    const open = (button) => button.getAttribute('aria-expanded') === 'true';
    function expand(button, state) {
      button.setAttribute('aria-expanded', String(state));
      button.nextElementSibling.hidden = !state;
    }
    function setMenu(visible) {
      toggle.setAttribute('aria-expanded', String(visible));
      toggle.setAttribute('aria-label', visible ? 'Đóng menu' : 'Mở menu');
      menu.classList.toggle('shown', visible);
      panels.forEach((b) => expand(b, false));
    }
    panels.forEach((b) => {
      b.addEventListener('click', () => panels.forEach((p) => expand(p, p === b && !open(p))));
      b.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          panels.forEach((p) => expand(p, p === b));
          b.nextElementSibling.querySelector('a').focus();
        }
      });
    });
    toggle.addEventListener('click', () => {
      setMenu(!open(toggle));
      if (open(toggle)) menu.querySelector('a').focus({ preventScroll: true });
    });
    document.addEventListener('click', (e) => {
      if (!bar.contains(e.target) || e.target.closest('a')) setMenu(false);
      else if (!e.target.closest('.nav-group')) panels.forEach((b) => expand(b, false));
    });
    bar.addEventListener('focusout', (e) => {
      if (!bar.contains(e.relatedTarget) && e.relatedTarget) setMenu(false);
      if (!narrow.matches)
        panels.forEach((b) => {
          if (e.relatedTarget && !b.parentElement.contains(e.relatedTarget)) expand(b, false);
        });
    });
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const active = panels.find(open);
      if (active) {
        expand(active, false);
        active.focus();
      } else if (open(toggle)) {
        setMenu(false);
        toggle.focus();
      }
    });
    narrow.addEventListener('change', () => setMenu(false));
    addEventListener('storage', () => {
      document.getElementById('navAuth').textContent = accountLabel();
    });
    const sectionLinks = [...menu.querySelectorAll(':scope > a')];
    if (cleanPath === '/') {
      const sections = ['projects', 'about', 'journey', 'services']
        .map((id) => document.getElementById(id))
        .filter(Boolean);
      function current() {
        const section = sections
          .filter((el) => el.getBoundingClientRect().top <= bar.offsetHeight + 90)
          .at(-1);
        sectionLinks.forEach((a) => {
          if (a.hash === (section ? '#' + section.id : '')) a.setAttribute('aria-current', 'location');
          else a.removeAttribute('aria-current');
        });
        panels.forEach((b) =>
          b.classList.toggle('active', b.getAttribute('aria-controls') === 'nav-' + section?.id),
        );
      }
      addEventListener('scroll', current, { passive: true });
      current();
    } else {
      panels.forEach((b) =>
        b.classList.toggle('active', !!b.nextElementSibling.querySelector('[aria-current]')),
      );
    }
  }

  if (footer) {
    const contacts = [
      ['Facebook', 'https://www.facebook.com/truong.bapngo.2k6'],
      ['Zalo', 'https://zalo.me/0337439799'],
      ['TikTok', 'https://www.tiktok.com/@nvtruong2406'],
    ];
    const note = footer.dataset.note;
    footer.outerHTML = `<footer id="contact" class="site-footer">
      <div class="wrap">
        <div class="foot-main">
          <div>
            <h2 class="eyebrow">Liên hệ với mình</h2>
            <a class="address" href="mailto:truonglofi006@gmail.com">truonglofi006@gmail.com ${icon('arrow-up-right')}</a>
            <div class="contact-options">${contacts.map(([name, url]) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${icon(name === 'Zalo' ? 'messages-square' : name.toLowerCase())}${name}</a>`).join('')}</div>
          </div>
          <figure><blockquote>“Sự tự tin dám thể hiện bản thân không phải là khao khát sự chú ý, mà là quyền được cất lên tiếng nói của riêng mình.”</blockquote><figcaption>— Ngô Văn Trường</figcaption></figure>
        </div>
        <div class="foot-base"><span>© ${new Date().getFullYear()} Ngô Văn Trường</span>
          <a href="/tai-khoan/">Tài khoản</a>
          <a href="#top">Về đầu trang ${icon('arrow-up')}</a>
        </div>
      </div>
    </footer>`;
    if (note) {
      const disclaimer = document.createElement('p');
      disclaimer.className = 'foot-note';
      disclaimer.textContent = note;
      document.querySelector('.foot-base').before(disclaimer);
    }
    if (!document.getElementById('top')) document.body.id = 'top';
    if (location.hash === '#contact')
      document.getElementById('contact').scrollIntoView({ behavior: 'instant' });
  }

  // Use the existing traffic analytics only on public pages and the published host.
  if (location.hostname === 'bapngotruong.github.io' && document.body.hasAttribute('data-analytics')) {
    const addScript = (src) => {
      const s = document.createElement('script');
      s.async = true;
      s.src = src;
      document.head.append(s);
    };
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', 'G-8JM5VVPJ3H');
    window.clarity =
      window.clarity ||
      function () {
        (window.clarity.q = window.clarity.q || []).push(arguments);
      };
    addScript('https://www.googletagmanager.com/gtag/js?id=G-8JM5VVPJ3H');
    addScript('https://www.clarity.ms/tag/yrsd07ghmy');
  }
})();
