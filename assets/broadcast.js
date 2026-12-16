(() => {
  const form = document.getElementById('ls-booking');
  const field = (name) => document.getElementById('ls-' + name);
  const preview = field('preview');
  const draft = field('draft');
  const status = field('status');

  function localDate() {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 10);
  }

  function clearDraft() {
    preview.hidden = true;
    draft.value = '';
    status.textContent = '';
  }

  for (const link of document.querySelectorAll('.ls-plans [data-plan]')) {
    link.addEventListener('click', () => {
      field('plan').value = link.dataset.plan;
      clearDraft();
    });
  }

  form.addEventListener('input', (event) => {
    clearDraft();
    if (event.target.getAttribute('aria-invalid') === 'true') {
      event.target.removeAttribute('aria-invalid');
      field('err-' + event.target.id.slice(3)).textContent = '';
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearDraft();

    const name = field('name').value.trim();
    const phone = field('phone').value.replace(/[\s.()-]/g, '');
    const date = field('date').value;
    const sport = field('sport').value;
    const note = field('note').value.trim();
    field('date').min = localDate();

    const errors = {
      name: !name && 'Vui lòng nhập tên người liên hệ.',
      phone:
        !/^(?:\+84|0)(?:[35789]\d{8}|2\d{9})$/.test(phone) &&
        'Vui lòng nhập số điện thoại Việt Nam bắt đầu bằng 0 hoặc +84.',
      sport: !sport && 'Vui lòng chọn môn thể thao.',
      date: !date
        ? 'Vui lòng chọn ngày diễn ra giải.'
        : field('date').validity.rangeUnderflow && 'Hãy chọn hôm nay hoặc một ngày sau đó.',
    };

    for (const [key, error] of Object.entries(errors)) {
      field(key).setAttribute('aria-invalid', String(Boolean(error)));
      field('err-' + key).textContent = error || '';
    }
    const firstInvalid = form.querySelector('[aria-invalid="true"]');
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const extras = Array.from(form.querySelectorAll('input:checked'), (el) => el.value);
    draft.value = [
      'Chào BNT Sports Media, mình muốn hỏi giá quay và livestream giải thể thao.',
      'Người liên hệ: ' + name,
      'Số điện thoại: ' + phone,
      'Môn thi đấu: ' + sport,
      'Ngày thi đấu: ' + date.split('-').reverse().join('/'),
      'Gói quan tâm: ' + field('plan').value,
      extras.length && 'Dịch vụ thêm: ' + extras.join(', '),
      note && 'Ghi chú: ' + note,
      'Nhờ bạn kiểm tra lịch và báo giá giúp mình. Cảm ơn bạn!',
    ]
      .filter(Boolean)
      .join('\n');

    preview.hidden = false;
    status.textContent =
      'Tin nhắn chưa được gửi. Hãy sao chép nội dung, mở Zalo rồi dán vào cuộc trò chuyện và gửi.';
    draft.focus({ preventScroll: true });
    preview.scrollIntoView({ block: 'center' });
  });

  field('copy').addEventListener('click', async () => {
    const message = draft.value;
    try {
      await navigator.clipboard.writeText(message);
      if (draft.value === message) {
        status.textContent = 'Đã sao chép. Bạn mở Zalo rồi dán nội dung vào cuộc trò chuyện và gửi nhé.';
      }
    } catch {
      if (draft.value !== message) return;
      draft.focus();
      draft.select();
      status.textContent =
        'Trình duyệt chưa cho phép sao chép tự động. Bạn hãy sao chép phần tin nhắn đã chọn rồi gửi qua Zalo.';
    }
  });

  field('date').min = localDate();
  form.hidden = false;
})();
