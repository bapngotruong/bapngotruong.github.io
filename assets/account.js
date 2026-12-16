(() => {
  'use strict';
  // Chỉ dùng khóa công khai. Quyền đọc dữ liệu và tải font được kiểm soát ở Supabase.
  const SUPABASE_URL = 'https://yhwmzmyzcnbwqnlbygcd.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_6smDpnX4yROemNgAbXMmoA_Ss0aQn1R';
  const FONT_FILE = 'BNTFONT-Regular.otf';
  const DEMO = !SUPABASE_URL && !SUPABASE_ANON_KEY;
  const DEMO_EMAIL = 'demo@bnt.vn';
  const $ = (id) => document.getElementById(id);
  const orders = { pending: 'Chờ xác nhận', paid: 'Đã thanh toán', cancelled: 'Đã hủy' };
  const bookings = {
    pending: 'Chờ xác nhận',
    confirmed: 'Đã xác nhận',
    done: 'Đã hoàn thành',
    cancelled: 'Đã hủy',
  };
  let sb;
  let signingUp = false;
  let activeUser = null;
  let revision = 0;

  // Bản dùng thử chỉ hoạt động khi cả hai giá trị cấu hình đều để trống.
  const demo = {
    async user() {
      const email = localStorage.getItem('bnt_demo_user');
      return email ? { email } : null;
    },
    async submit(email) {
      localStorage.setItem('bnt_demo_user', email);
      return { email };
    },
    async signOut() {
      localStorage.removeItem('bnt_demo_user');
    },
    async orders(user) {
      return user.email === DEMO_EMAIL
        ? [
            {
              id: 'DH002',
              kind: 'shirt',
              item: 'Áo đấu BNT Exclusive',
              amount: 499000,
              status: 'pending',
              created_at: '2026-10-05',
            },
            {
              id: 'DH001',
              kind: 'font',
              item: 'BNT Font · Gói đầy đủ',
              amount: 2475000,
              status: 'paid',
              created_at: '2026-09-20',
            },
          ]
        : [];
    },
    async bookings(user) {
      return user.email === DEMO_EMAIL
        ? [
            {
              plan: 'Tư vấn chiến lược (60 phút)',
              scheduled_at: '2026-10-15T20:00:00+07:00',
              status: 'confirmed',
            },
          ]
        : [];
    },
    async download() {
      return null;
    },
  };

  function result({ data, error }) {
    if (error) throw error;
    return data;
  }

  const live = {
    async user() {
      const { data, error } = await sb.auth.getUser();
      if (error?.name === 'AuthSessionMissingError' || error?.status === 401 || error?.status === 403)
        return null;
      if (error) throw error;
      return data.user;
    },
    async submit(email, password, name) {
      if (signingUp) {
        const data = result(
          await sb.auth.signUp({
            email,
            password,
            options: { data: { name }, emailRedirectTo: location.origin + '/tai-khoan/' },
          }),
        );
        return data.session ? data.user : null;
      }
      return result(await sb.auth.signInWithPassword({ email, password })).user;
    },
    async signOut() {
      result(await sb.auth.signOut());
    },
    async orders() {
      return result(
        await sb
          .from('orders')
          .select('id,kind,item,amount,status,created_at')
          .order('created_at', { ascending: false }),
      );
    },
    async bookings() {
      return result(
        await sb
          .from('bookings')
          .select('plan,scheduled_at,status')
          .order('created_at', { ascending: false }),
      );
    },
    async download() {
      return result(await sb.storage.from('fonts').createSignedUrl(FONT_FILE, 60)).signedUrl;
    },
  };
  const api = DEMO ? demo : live;

  function message(id, text = '', state = '') {
    const element = $(id);
    element.textContent = text;
    element.classList.toggle('is-error', state === 'error');
    element.classList.toggle('is-success', state === 'success');
  }

  function authError(error) {
    const m = error.message || '';
    if (/Invalid login/i.test(m)) return 'Email hoặc mật khẩu chưa đúng. Vui lòng kiểm tra lại.';
    if (/already registered/i.test(m)) return 'Email này đã có tài khoản. Bạn hãy đăng nhập.';
    if (/Email not confirmed/i.test(m)) return 'Bạn cần mở thư xác nhận email trước khi đăng nhập.';
    if (/rate limit/i.test(m)) return 'Bạn thao tác quá nhanh. Vui lòng thử lại sau ít phút.';
    if (/weak password|password should/i.test(m))
      return 'Mật khẩu chưa đủ mạnh. Bạn hãy thử mật khẩu dài hơn.';
    if (/fetch|network/i.test(m)) return 'Không kết nối được dịch vụ. Kiểm tra mạng và thử lại nhé.';
    return 'Chưa thể xử lý yêu cầu. Vui lòng thử lại sau.';
  }

  function busy(isBusy) {
    $('authFields').disabled = isBusy;
    $('segUp').disabled = isBusy;
    $('segIn').disabled = isBusy;
    $('authForm').setAttribute('aria-busy', String(isBusy));
  }

  function showPassword(visible) {
    $('fPass').type = visible ? 'text' : 'password';
    $('togglePassword').setAttribute('aria-pressed', String(visible));
  }

  function clearErrors() {
    for (const field of [$('fEmail'), $('fPass')]) {
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-describedby');
    }
    message('msg');
  }

  function invalid(input, text) {
    message('msg', text, 'error');
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', 'msg');
    input.focus();
  }

  function mode(register) {
    signingUp = register;
    $('authTitle').textContent = register ? 'Tạo tài khoản' : 'Đăng nhập';
    $('submitText').textContent = register ? 'Đăng ký' : 'Đăng nhập';
    $('signInLink').hidden = !register;
    $('signUpLink').hidden = register;
    $('nameWrap').hidden = !register;
    $('fPass').autocomplete = register ? 'new-password' : 'current-password';
    $('fPass').value = '';
    showPassword(false);
    clearErrors();
    $('authTitle').focus();
  }

  $('segUp').onclick = () => mode(true);
  $('segIn').onclick = () => mode(false);
  $('authForm').addEventListener('input', clearErrors);
  $('togglePassword').onclick = () => showPassword($('fPass').type === 'password');
  $('btnDemoFill').onclick = () => {
    mode(false);
    $('fEmail').value = DEMO_EMAIL;
    $('fPass').value = 'demo1234';
    $('btnSubmit').focus();
  };
  $('retryAuth').onclick = () => location.reload();

  $('btnGoogle').onclick = async () => {
    busy(true);
    message('msg', 'Đang mở Google…');
    try {
      result(
        await sb.auth.signInWithOAuth({
          provider: 'google',
          options: { redirectTo: location.origin + '/tai-khoan/' },
        }),
      );
    } catch {
      message('msg', 'Chưa thể mở Google. Bạn có thể đăng nhập bằng email.', 'error');
    } finally {
      busy(false);
    }
  };

  $('authForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    if ($('authFields').disabled) return;
    clearErrors();
    const email = $('fEmail').value.trim();
    const password = $('fPass').value;
    if (!$('fEmail').validity.valid || !/^\S+@\S+\.\S+$/.test(email)) {
      return invalid($('fEmail'), 'Nhập địa chỉ email hợp lệ.');
    }
    if (password.length < 6) return invalid($('fPass'), 'Mật khẩu cần ít nhất 6 ký tự.');
    busy(true);
    message('msg', signingUp ? 'Đang tạo tài khoản…' : 'Đang đăng nhập…');
    try {
      const user = await api.submit(email, password, $('fName').value.trim());
      if (!user) {
        mode(false);
        message('msg', 'Hãy mở thư xác nhận trong hộp thư của bạn rồi đăng nhập.', 'success');
      } else {
        message('msg');
        showDashboard(user);
      }
    } catch (error) {
      message('msg', authError(error), 'error');
    } finally {
      busy(false);
    }
  });

  function textElement(tag, text, className) {
    const el = document.createElement(tag);
    el.textContent = text;
    if (className) el.className = className;
    return el;
  }

  function dateText(value, withTime) {
    if (!value || !Number.isFinite(Date.parse(value))) return withTime ? 'Chưa xếp lịch' : '';
    const format = { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh' };
    if (withTime) Object.assign(format, { hour: '2-digit', minute: '2-digit' });
    return new Date(value).toLocaleString('vi-VN', format) + (withTime ? ' (giờ Việt Nam)' : '');
  }

  function record(data, isOrder) {
    const row = document.createElement('div');
    row.className = 'account-record';
    const info = document.createElement('div');
    const end = document.createElement('div');
    end.className = 'account-record-end';
    const detail = isOrder
      ? ['Mã đơn ' + data.id, dateText(data.created_at, false)].filter(Boolean).join(' · ')
      : dateText(data.scheduled_at, true);
    info.append(textElement('strong', isOrder ? data.item : data.plan), textElement('small', detail));
    if (isOrder && data.amount != null) {
      end.append(textElement('strong', Number(data.amount).toLocaleString('vi-VN') + ' ₫'));
    }
    const labels = isOrder ? orders : bookings;
    const status = textElement(
      'span',
      Object.hasOwn(labels, data.status) ? labels[data.status] : 'Chưa cập nhật',
      'account-tag',
    );
    status.dataset.status = data.status;
    end.append(status);
    row.append(info, end);
    return row;
  }

  async function loadHistory(isOrder) {
    // Bỏ qua kết quả cũ nếu người dùng đã đăng xuất trong lúc tải.
    const request = revision;
    const panel = isOrder ? $('p-orders') : $('p-book');
    panel.replaceChildren(textElement('p', 'Đang tải…'));
    if (isOrder) {
      $('viewFont').hidden = true;
      $('btnDl').hidden = true;
      $('p-dl').textContent = 'Đang kiểm tra đơn hàng…';
    }
    try {
      const rows = isOrder ? await api.orders(activeUser) : await api.bookings(activeUser);
      if (request !== revision) return;
      if (rows.length) {
        panel.replaceChildren(...rows.map((row) => record(row, isOrder)));
      } else {
        panel.innerHTML = isOrder
          ? '<p>Bạn chưa có đơn hàng nào. Xem <a href="/font/">BNT Font</a> hoặc <a href="/ao-dau/">áo đấu</a>.</p>'
          : '<p>Bạn chưa có lịch tư vấn. Xem <a href="/tu-van/">các gói tư vấn</a>.</p>';
      }
      if (isOrder) {
        const paid = rows.some((o) => o.kind === 'font' && o.status === 'paid');
        $('btnDl').hidden = !paid;
        $('viewFont').hidden = paid;
        $('p-dl').textContent = paid
          ? 'Mỗi lần bấm tải, liên kết có hiệu lực trong 60 giây.'
          : 'Bạn có thể tải bộ font sau khi đơn hàng được xác nhận thanh toán.';
      }
    } catch {
      if (request !== revision) return;
      if (isOrder) $('p-dl').textContent = 'Hãy tải lại đơn hàng để kiểm tra quyền tải font.';
      const retry = textElement('button', 'Tải lại', 'account-retry');
      retry.type = 'button';
      retry.onclick = () => loadHistory(isOrder);
      panel.replaceChildren(textElement('p', 'Chưa thể tải dữ liệu.'), retry);
    }
  }

  function navText(text) {
    const label = $('navAuth');
    if (label) label.textContent = text;
  }

  function showDashboard(user) {
    revision++;
    activeUser = user;
    $('authView').hidden = true;
    $('authForm').reset();
    showPassword(false);
    $('dashView').hidden = false;
    $('who').textContent = [user.user_metadata?.name, user.email].filter(Boolean).join(' · ');
    if (DEMO) $('dashLabel').textContent = 'Dữ liệu mẫu';
    navText('Tài khoản');
    $('dashTitle').focus({ preventScroll: true });
    loadHistory(true);
    loadHistory(false);
  }

  function signedOut() {
    revision++;
    activeUser = null;
    $('dashView').hidden = true;
    $('authView').hidden = false;
    for (const id of ['p-orders', 'p-book', 'p-dl', 'who', 'dlMessage', 'dashMessage'])
      $(id).replaceChildren();
    navText('Đăng nhập');
    mode(false);
  }

  $('btnOut').onclick = async () => {
    $('btnOut').disabled = true;
    try {
      await api.signOut();
      if (activeUser) signedOut();
    } catch {
      message('dashMessage', 'Chưa thể đăng xuất. Bạn hãy kiểm tra kết nối và thử lại.', 'error');
    } finally {
      $('btnOut').disabled = false;
    }
  };

  $('btnDl').onclick = async () => {
    const request = revision;
    $('btnDl').disabled = true;
    message('dlMessage', 'Đang tạo liên kết tải…');
    try {
      const url = await api.download();
      if (request !== revision) return;
      message('dlMessage', DEMO ? 'Bản dùng thử không tải tệp thật.' : '');
      if (url) location.assign(url);
    } catch {
      if (request === revision)
        message('dlMessage', 'Không tải được font. Vui lòng thử lại hoặc đăng nhập lại.');
    } finally {
      $('btnDl').disabled = false;
    }
  };

  function loadClient() {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      const timeout = setTimeout(reject, 15000);
      script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
      script.onload = () => {
        clearTimeout(timeout);
        resolve();
      };
      script.onerror = () => {
        clearTimeout(timeout);
        reject();
      };
      document.head.appendChild(script);
    });
  }

  async function init() {
    busy(true);
    $('googleChoice').hidden = DEMO;
    $('demoNote').hidden = !DEMO;
    message('msg', 'Đang kết nối…');
    try {
      if (!DEMO) {
        await loadClient();
        sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        sb.auth.onAuthStateChange((event, session) => {
          if (event === 'SIGNED_OUT' && activeUser) signedOut();
          if (event === 'SIGNED_IN' && session?.user && activeUser?.id !== session.user.id) {
            // Khi đổi tài khoản ở thẻ khác, chờ Supabase hoàn tất đồng bộ phiên.
            const current = revision;
            setTimeout(() => {
              if (revision === current && !$('authFields').disabled) showDashboard(session.user);
            }, 0);
          }
        });
      }
      const user = await api.user();
      if (user) showDashboard(user);
      else navText('Đăng nhập');
      message('msg');
      busy(false);
    } catch {
      message('msg', 'Không kết nối được dịch vụ đăng nhập. Vui lòng kiểm tra mạng rồi thử lại.', 'error');
      $('retryAuth').hidden = false;
    }
  }
  init();
})();
