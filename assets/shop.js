(() => {
  const $ = (selector) => document.querySelector(selector);
  const checkout = $('.checkout');
  const video = $('#mainVideo');
  if (video) {
    const options = document.querySelectorAll('.font-shop input[name="package"]');
    options.forEach((option) =>
      option.addEventListener('change', () => {
        const pack = options[0].checked;
        $('#openModal').hidden = !pack;
        $('#single').hidden = pack;
        $('#offer').innerHTML = pack
          ? 'Giá gốc của cả bộ là <del>3.225.000 ₫</del>.'
          : 'Giá gốc từ <del>129 USD</del>. Liên hệ để chọn kiểu chữ và xác nhận giá.';
      }),
    );
    const thumbnails = document.querySelectorAll('.thumbnails button');
    thumbnails.forEach((button) =>
      button.addEventListener('click', () => {
        const play = button.hasAttribute('data-preview');
        thumbnails.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
        video.hidden = !play;
        $('#mainImage').hidden = play;
        $('.zoom').hidden = play;
        $('#video-error').hidden = true;
        if (play) {
          video.play().catch((err) => {
            if (err.name !== 'AbortError') $('#video-error').hidden = false;
          });
        } else {
          video.pause();
          const source = button.querySelector('img');
          $('#mainImage').src = source.src;
          $('#mainImage').alt = source.alt;
        }
      }),
    );
  }

  $('.zoom')?.addEventListener('click', () => {
    const art = $('.merch-art img');
    const big = $('.lightbox img');
    big.src = art.src;
    big.alt = art.alt;
    $('.lightbox').showModal();
  });

  document.querySelectorAll('[data-checkout]').forEach((button) =>
    button.addEventListener('click', () => {
      const plan = button.closest('.plan');
      let name, price, note, confirm;
      if (plan) {
        const option = plan.querySelector('input:checked').closest('label');
        name = plan.querySelector('h3').textContent + ' · ' + option.querySelector('span').textContent;
        price = option.querySelector('strong').textContent;
        note = 'Trao đổi thời gian với Ôeng trước khi chuyển khoản.';
        confirm = 'Gửi biên lai qua một trong hai kênh dưới đây để Ôeng xác nhận lịch.';
      } else if (video) {
        const pack = $('.font-shop input');
        if (!pack.checked) return;
        name = 'BNT Font · Gói đầy đủ';
        price = pack.closest('label').querySelector('strong').textContent;
        note = 'Vui lòng xác nhận điều khoản sử dụng trước khi mua.';
        confirm = 'Gửi biên lai và email tài khoản để mình xác nhận quyền tải bộ chữ.';
      } else {
        name = 'Áo đấu BNT Exclusive · Đặt trước';
        price = $('.price strong').textContent;
        note = 'Nội dung chuyển khoản là [Tên] + [SĐT] + pay ao bnt';
        confirm = 'Gửi biên lai để mình xác nhận đơn đặt trước và trao đổi thời gian giao áo.';
      }
      $('#selection').textContent = name;
      $('#total').textContent = price;
      $('#transfer-note').textContent = note;
      $('#confirm-note').textContent = confirm;
      checkout.showModal();
      checkout.scrollTop = 0;
    }),
  );
  document.querySelectorAll('dialog').forEach((d) =>
    d.addEventListener('click', (e) => {
      if (e.target !== d) return;
      const box = d.getBoundingClientRect();
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)
        d.close();
    }),
  );
  function openDetails() {
    const panel = document.getElementById(location.hash.slice(1))?.closest('details');
    if (panel) panel.open = true;
  }
  addEventListener('hashchange', openDetails);
  openDetails();
})();
