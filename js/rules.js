(() => {
  const session = () => { try { return JSON.parse(localStorage.getItem('hanoiXuaSession')); } catch { return null; } };
  const authForm = document.querySelector('[data-auth-form]');
  const PHONE = '(0|\\+84)[35789][0-9]{8}';

  // 1. Chưa đăng nhập: chỉ được xem. Bắt ở window để chạy trước core.js.
  const needLogin = e => {
    e.preventDefault(); e.stopImmediatePropagation();
    document.querySelector('[data-checkout-modal]')?.close();
    const modal = document.querySelector('[data-auth-modal]');
    modal.querySelector('[data-auth-message]').textContent = 'Vui lòng đăng nhập hoặc đăng ký để mua hàng.';
    modal.showModal();
  };
  window.addEventListener('click', e => { if (!session() && e.target.closest('[data-add], [data-product-add], [data-step], [data-open-checkout]')) needLogin(e); }, true);
  window.addEventListener('submit', e => { if (!session() && e.target.matches('[data-checkout-form]')) needLogin(e); }, true);

  // 2. Kiểm tra email, số điện thoại, mật khẩu.
  document.querySelectorAll('input[name=phone]').forEach(i => { i.pattern = PHONE; i.title = 'Số di động Việt Nam 10 số, ví dụ 0912345678'; i.maxLength = 12; });
  const email = authForm.elements.email;
  email.pattern = '[^@\\s]+@[^@\\s]+\\.[A-Za-z]{2,}'; email.title = 'Ví dụ: ten@gmail.com';
  const applyMode = () => {
    const register = authForm.dataset.mode === 'register';
    authForm.elements.password.minLength = register ? 8 : 6;
    authForm.elements.password.title = register ? 'Ít nhất 8 ký tự, được dùng ký tự đặc biệt' : '';
    authForm.elements.phone.required = authForm.elements.name.required = register;
  };
  document.querySelectorAll('[data-auth-tab]').forEach(t => t.addEventListener('click', applyMode));
  applyMode();
  window.addEventListener('submit', e => {
    if (e.target !== authForm || authForm.dataset.mode !== 'register' || authForm.elements.password.value.length >= 8) return;
    e.preventDefault(); e.stopImmediatePropagation();
    authForm.querySelector('[data-auth-message]').textContent = 'Mật khẩu phải có ít nhất 8 ký tự.';
  }, true);

  // 3. Điền sẵn thông tin nhận hàng từ hồ sơ.
  const checkout = document.querySelector('[data-checkout-form]');
  const user = session();
  if (checkout && user) ['name', 'phone', 'address'].forEach(n => { checkout.elements[n].defaultValue = user[n] || ''; });

  // 4. Gợi ý địa chỉ bằng Google Places (chỉ chạy khi có mapsKey).
  const key = window.HX_CONFIG.mapsKey;
  if (!key) return;
  window.hxMaps = async () => {
    const { PlaceAutocompleteElement } = await google.maps.importLibrary('places');
    document.querySelectorAll('[data-profile-form] [name=address], [data-checkout-form] [name=address]').forEach(field => {
      const search = new PlaceAutocompleteElement({ includedRegionCodes: ['vn'] });
      search.placeholder = 'Tìm địa chỉ trên Google Maps';
      field.closest('label').before(search);
      search.addEventListener('gmp-select', async ({ placePrediction }) => {
        const place = placePrediction.toPlace();
        await place.fetchFields({ fields: ['formattedAddress'] });
        field.value = place.formattedAddress;
      });
    });
  };
  document.head.insertAdjacentHTML('beforeend', '<style>fieldset:disabled gmp-place-autocomplete{display:none}</style>');
  const script = document.createElement('script');
  script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&loading=async&language=vi&region=VN&callback=hxMaps`;
  document.head.append(script);
})();
