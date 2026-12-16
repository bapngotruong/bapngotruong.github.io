(() => {
  const form = document.getElementById('design-request');
  const status = document.getElementById('design-status');
  const draft = document.getElementById('draft');
  const email = 'truonglofi006@gmail.com';
  const { kind, request } = form.elements;
  function message() {
    request.setCustomValidity(request.value.trim() ? '' : 'Bạn hãy mô tả ngắn gọn yêu cầu của mình.');
    if (!form.reportValidity()) return;
    return `Chào Trường,\nMình muốn trao đổi về thiết kế cho hạng mục “${kind.value}”.\n\n${request.value.trim()}`;
  }
  form.hidden = false;
  form.addEventListener('input', () => {
    request.setCustomValidity('');
    draft.hidden = true;
    status.textContent = '';
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const body = message();
    if (!body) return;
    status.textContent = 'Nếu ứng dụng thư không mở, hãy sao chép nội dung và gửi đến ' + email + '.';
    location.href = `mailto:${email}?subject=${encodeURIComponent('Yêu cầu thiết kế · ' + kind.value)}&body=${encodeURIComponent(body)}`;
  });
  document.getElementById('copy').addEventListener('click', async () => {
    const body = message();
    if (!body) return;
    try {
      await navigator.clipboard.writeText(body);
      draft.hidden = true;
      status.textContent = 'Đã sao chép. Bạn có thể gửi qua Zalo hoặc email đến ' + email + '.';
    } catch {
      status.textContent = 'Bạn có thể sao chép nội dung dưới đây để gửi đến ' + email + '.';
      draft.value = body;
      draft.hidden = false;
      draft.focus();
      draft.select();
    }
  });
})();
