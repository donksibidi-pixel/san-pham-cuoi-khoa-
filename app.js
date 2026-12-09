// Loader tương thích: các HTML cũ sẽ nạp catalog dùng chung trước tiên.
const dataScript = document.createElement('script');
dataScript.src = 'data.js';
dataScript.onload = () => { const coreScript = document.createElement('script'); coreScript.src = 'core.js'; document.body.append(coreScript); };
document.body.append(dataScript);
/*
  'use strict';

  const textWalker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (textWalker.nextNode()) textNodes.push(textWalker.currentNode);
  textNodes.forEach(node => {
    if (/^\s*\+/.test(node.textContent)) node.textContent = node.textContent.replace(/^\s*\+/, '');
  });

  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const money = value => `${new Intl.NumberFormat('vi-VN').format(value)}đ`;
  let cards = $$('.product-card');
  const products = $('[data-products]');
  let cart = JSON.parse(localStorage.getItem('hanoiXuaCart') || '[]');
  let session = JSON.parse(localStorage.getItem('hanoiXuaSession') || 'null');

  const element = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  };

  const extraProducts = [
    ['tra', 'Trà cà gai leo', 75000, 'https://hanoixua.com.vn/wp-content/uploads/2024/02/tra-thao-moc-ha-noi-xua.png'],
    ['tra', 'Trà diếp cá', 75000, 'https://hanoixua.com.vn/wp-content/uploads/2024/02/tra-thao-moc-ha-noi-xua.png'],
    ['omai', 'Mận mộc châu', 45000, 'https://hanoixua.com.vn/wp-content/uploads/2025/12/man-moc-chau.jpg'],
    ['ngo', 'Bắp bò lá chanh gói 120g', 20000, 'https://hanoixua.com.vn/wp-content/uploads/2020/02/BAP-BO-LA-CHANH-160G.jpg'],
    ['ngo', 'Bắp bò lá chanh gói 450g', 69000, 'https://hanoixua.com.vn/wp-content/uploads/2025/03/BAP-BO-LA-CHANH-450G.jpg'],
    ['ngo', 'Bắp gà lá chanh 450g', 69000, 'https://hanoixua.com.vn/wp-content/uploads/2025/03/BAP-GA-LA-CHANH-450G.jpg'],
    ['ngo', 'Bắp gà lá chanh hộp 180g', 34000, 'https://hanoixua.com.vn/wp-content/uploads/2022/09/BAP-GA-LA-CHANH-HOP.jpg'],
    ['banh', 'Kẹo sìu châu gói 220g', 25000, 'https://hanoixua.com.vn/wp-content/uploads/2024/02/keo-siu-chau-thuong-hang-ha-noi-xua.png'],
    ['banh', 'Kẹo sìu châu gói 450g', 42000, 'https://hanoixua.com.vn/wp-content/uploads/2025/12/keo-siu-chau-ha-noi-xua.png'],
    ['banh', 'Kẹo lạc đỏ gói 220g', 30000, 'https://hanoixua.com.vn/wp-content/uploads/2024/02/keo-lac-do.jpg'],
    ['banh', 'Kẹo Dồi Lạc Thượng Hạng', 80000, 'https://hanoixua.com.vn/wp-content/uploads/2026/04/keo-doi-lac-ha-noi-xua-new.jpg'],
    ['muoi', 'Muối chẩm chéo Điện Biên 130g', 12000, 'https://hanoixua.com.vn/wp-content/uploads/2026/04/z7758713793825_486d8e9decba379f3529cc0caa5d6bfb.jpg'],
    ['muoi', 'Muối ô mai Hà Nội Xưa 130g', 12000, 'https://hanoixua.com.vn/wp-content/uploads/2026/04/z7758712801793_40c46702131a33f2a9d7e8e0e3bd3608.jpg'],
    ['muoi', 'Muối ớt chua cay Hà Nội Xưa 130g', 12000, 'https://hanoixua.com.vn/wp-content/uploads/2026/04/z7758712281074_ee736fa604fa4220a8d8c98f8b64f5f9.jpg'],
    ['muoi', 'Muối tôm Tây Ninh Hà Nội Xưa 130g', 12000, 'https://hanoixua.com.vn/wp-content/uploads/2026/04/z7758713541228_4d3745204c375e32605cdaa25fdbdbc6.jpg'],
    ['nuoc', 'Nước Chấm Hải Sản vị tiêu xanh', 70000, 'https://hanoixua.com.vn/wp-content/uploads/2022/09/NUOC-CHAM-HAI-SAN-VI-TIEU-XANH.jpg'],
    ['nuoc', 'Nước Chấm Hải Sản vị ớt đỏ', 70000, 'https://hanoixua.com.vn/wp-content/uploads/2022/09/NUOC-CHAM-HAI-SAN-VI-OT-DO-2.jpg'],
    ['nuoc', 'Nước Sốt Me vị chua ngọt', 49000, 'https://hanoixua.com.vn/wp-content/uploads/2022/09/SOT-ME-VI-CHUA-NGOT1.jpg'],
    ['nuoc', 'Nước Sốt Me vị tỏi ớt', 49000, 'https://hanoixua.com.vn/wp-content/uploads/2022/09/SOT-ME-VI-TOI-OI.jpg'],
  ];

  extraProducts.forEach(([category, name, price, imageUrl]) => {
    const card = document.createElement('article');
    card.className = 'product-card';
    card.dataset.category = category;
    card.dataset.price = price;
    card.innerHTML = `<div class="product-image"><span class="badge">Bán chạy</span><img loading="lazy" src="${imageUrl}" alt="${name}"><button class="quick-view" type="button">Xem nhanh</button></div><p class="category">${category.toUpperCase()}</p><h3>${name}</h3><div class="price">${money(price)}</div><button class="add-cart" type="button" data-product="${name}" data-price="${price}">Thêm vào giỏ <span>+</span></button>`;
    productsRoot.append(card);
  });
  cards = $$('.product-card');

  const renderCart = () => {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    $('[data-cart-count]').textContent = count;
    $('[data-subtotal]').textContent = money(total);
    const root = $('[data-drawer-items]');
    root.replaceChildren();
    if (!cart.length) root.append(element('p', 'Giỏ hàng của bạn đang trống.'));
    cart.forEach(item => {
      const row = element('div', undefined, 'drawer-item');
      row.append(element('strong', item.name), element('span', `${item.quantity} × ${money(item.price)}`));
      root.append(row);
    });
  };

  const toggleCart = open => {
    $('[data-cart-drawer]').classList.toggle('is-open', open);
    $('[data-scrim]').classList.toggle('is-active', open);
    $('[data-cart-drawer]').setAttribute('aria-hidden', String(!open));
  };

  const updateAccountButton = () => {
    $('[data-auth]').textContent = session ? `${session.name || session.email} · Cài đặt` : 'Đăng nhập / Đăng ký';
  };

  const openProfile = () => {
    if (!session) {
      $('[data-auth-modal]').showModal();
      return;
    }
    let modal = $('[data-profile-modal]');
    if (!modal) {
      modal = document.createElement('dialog');
      modal.className = 'profile-modal form-modal';
      modal.dataset.profileModal = '';
      modal.innerHTML = '<button class="modal-close" type="button" data-close-profile>×</button><form data-profile-form><p class="eyebrow">Cài đặt tài khoản</p><h2>Thông tin của bạn</h2><label>Họ và tên<input name="name" required></label><label>Email<input name="email" type="email" readonly></label><label>Số điện thoại<input name="phone" type="tel"></label><label>Địa chỉ nhận hàng<textarea name="address" rows="3"></textarea></label><button class="button button-dark" type="submit">LƯU THÔNG TIN</button><button class="text-link" type="button" data-logout>Đăng xuất</button><p class="form-message" data-profile-message role="status"></p></form>';
      document.body.append(modal);
      modal.querySelector('[data-close-profile]').addEventListener('click', () => modal.close());
      modal.querySelector('[data-logout]').addEventListener('click', () => { session = null; localStorage.removeItem('hanoiXuaSession'); updateAccountButton(); modal.close(); });
      modal.querySelector('[data-profile-form]').addEventListener('submit', event => {
        event.preventDefault();
        session = { ...session, ...Object.fromEntries(new FormData(event.currentTarget)) };
        localStorage.setItem('hanoiXuaSession', JSON.stringify(session));
        const accounts = JSON.parse(localStorage.getItem('hanoiXuaAccounts') || '[]');
        const index = accounts.findIndex(account => account.email === session.email);
        if (index >= 0) { accounts[index] = { ...accounts[index], ...session }; localStorage.setItem('hanoiXuaAccounts', JSON.stringify(accounts)); }
        updateAccountButton();
        $('[data-profile-message]').textContent = 'Đã lưu thông tin tài khoản.';
      });
    }
    const form = modal.querySelector('[data-profile-form]');
    Object.entries(session).forEach(([key, value]) => {
      if (form.elements[key]) form.elements[key].value = value;
    });
    modal.showModal();
  };

  const addToCart = button => {
    const item = cart.find(entry => entry.name === button.dataset.product);
    if (item) item.quantity += 1;
    else cart.push({ name: button.dataset.product, price: Number(button.dataset.price), quantity: 1 });
    localStorage.setItem('hanoiXuaCart', JSON.stringify(cart));
    renderCart();
    toggleCart(true);
  };

  const showProduct = card => {
    const content = $('[data-product-content]');
    const name = card.querySelector('h3').textContent;
    content.replaceChildren();
    const image = document.createElement('img');
    image.src = card.querySelector('img').src;
    image.alt = name;
    const details = element('div', undefined, 'product-detail-copy');
    details.append(element('p', card.querySelector('.category').textContent, 'category'), element('h2', name), element('strong', money(Number(card.dataset.price)), 'detail-price'), element('p', 'Thức quà truyền thống được giới thiệu trong danh mục sản phẩm Hà Nội Xưa.'), element('p', 'Thông tin thành phần, công dụng, bảo quản và giao hàng sẽ được cập nhật theo dữ liệu chính thức.'));
    const button = element('button', 'THÊM VÀO GIỎ', 'button button-dark');
    button.dataset.product = card.querySelector('.add-cart').dataset.product;
    button.dataset.price = card.dataset.price;
    details.append(button);
    content.append(image, details);
    $('[data-product-modal]').showModal();
  };

  $('[data-menu]').addEventListener('click', () => {
    const nav = $('[data-mobile-nav]');
    const open = nav.classList.toggle('is-open');
    $('[data-menu]').setAttribute('aria-expanded', String(open));
  });
  $$('.nav-inner a, .mobile-nav a').forEach(link => link.addEventListener('click', () => {
    $$('.nav-inner a').forEach(item => item.classList.toggle('active', item.getAttribute('href') === link.getAttribute('href')));
  }));
  $('[data-cart]').addEventListener('click', () => toggleCart(true));
  $('[data-close-cart]').addEventListener('click', () => toggleCart(false));
  $('[data-scrim]').addEventListener('click', () => toggleCart(false));
  $('[data-close-product]').addEventListener('click', () => $('[data-product-modal]').close());
  $('[data-auth]').addEventListener('click', openProfile);
  $('[data-close-auth]').addEventListener('click', () => $('[data-auth-modal]').close());
  $('[data-close-checkout]').addEventListener('click', () => $('[data-checkout-modal]').close());

  products.addEventListener('click', event => {
    const button = event.target.closest('.add-cart, .quick-view');
    const card = event.target.closest('.product-card');
    if (!card) return;
    if (button && button.classList.contains('add-cart')) addToCart(button);
    else showProduct(card);
  });
  $('[data-product-modal]').addEventListener('click', event => {
    if (event.target === event.currentTarget) event.currentTarget.close();
    const button = event.target.closest('.product-detail-copy .button');
    if (button) { addToCart(button); $('[data-product-modal]').close(); }
  });
  $$('.filter-tabs button').forEach(button => button.addEventListener('click', () => {
    $$('.filter-tabs button').forEach(tab => tab.classList.toggle('is-active', tab === button));
    cards.forEach(card => { card.hidden = button.dataset.filter !== 'all' && card.dataset.category !== button.dataset.filter; });
  }));
  $$('[data-category-link]').forEach(link => link.addEventListener('click', () => {
    const category = link.dataset.categoryLink;
    cards.forEach(card => { card.hidden = card.dataset.category !== category; });
  }));
  $('[data-sort]').addEventListener('change', event => {
    const direction = event.target.value;
    const sorted = direction === 'featured'
      ? [...cards]
      : [...cards].sort((a, b) => direction === 'high'
        ? Number(b.dataset.price) - Number(a.dataset.price)
        : Number(a.dataset.price) - Number(b.dataset.price));
    sorted.forEach(card => products.append(card));
  });
  $('[data-search]').addEventListener('input', event => {
    const query = event.target.value.trim().toLocaleLowerCase('vi');
    cards.forEach(card => { card.hidden = Boolean(query) && !card.textContent.toLocaleLowerCase('vi').includes(query); });
  });
  $('[data-search-button]').addEventListener('click', () => $('[data-search]').focus());
  $('[data-checkout]').addEventListener('click', () => { if (cart.length) { toggleCart(false); $('[data-checkout-modal]').showModal(); } });
  $('[data-checkout]').addEventListener('click', () => {
    if (!session) return;
    const form = $('[data-checkout-form]');
    form.elements.customerName.value = session.name || '';
    form.elements.phone.value = session.phone || '';
    form.elements.address.value = session.address || '';
  });
  $$('input[name="payment"]').forEach(input => input.addEventListener('change', event => { $('[data-online-payment]').hidden = event.target.value !== 'online'; }));

  const authForm = $('[data-auth-form]');
  $$('[data-auth-tab]').forEach(tab => tab.addEventListener('click', () => {
    const register = tab.dataset.authTab === 'register';
    $('[data-auth-title]').textContent = register ? 'Tạo tài khoản mới' : 'Chào mừng trở lại';
    $('[data-auth-submit]').textContent = register ? 'ĐĂNG KÝ' : 'ĐĂNG NHẬP';
    $('.register-field').hidden = !register;
    authForm.dataset.mode = register ? 'register' : 'login';
    $$('[data-auth-tab]').forEach(item => item.classList.toggle('is-active', item === tab));
  }));
  authForm.addEventListener('submit', event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(authForm));
    const accounts = JSON.parse(localStorage.getItem('hanoiXuaAccounts') || '[]');
    const email = String(data.email).trim().toLowerCase();
    const message = $('[data-auth-message]');
    if (authForm.dataset.mode === 'register') {
      if (accounts.some(account => account.email === email)) message.textContent = 'Email này đã được đăng ký.';
      else { accounts.push({ name: data.name, email, password: data.password, phone: '', address: '' }); localStorage.setItem('hanoiXuaAccounts', JSON.stringify(accounts)); session = accounts.at(-1); localStorage.setItem('hanoiXuaSession', JSON.stringify(session)); updateAccountButton(); message.textContent = 'Đăng ký thành công trên thiết bị này.'; }
    } else {
      const account = accounts.find(item => item.email === email && item.password === data.password);
      session = account || null;
      if (session) localStorage.setItem('hanoiXuaSession', JSON.stringify(session));
      updateAccountButton();
      message.textContent = session ? 'Đăng nhập thành công. Bạn có thể mở cài đặt tài khoản.' : 'Email hoặc mật khẩu chưa đúng.';
    }
  });
  $('[data-checkout-form]').addEventListener('submit', event => {
    event.preventDefault();
    const customer = Object.fromEntries(new FormData(event.currentTarget));
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    localStorage.setItem('hanoiXuaLastOrder', JSON.stringify({ customer, items: cart, total, createdAt: new Date().toISOString() }));
    cart = [];
    localStorage.setItem('hanoiXuaCart', '[]');
    renderCart();
    $('[data-checkout-message]').textContent = customer.payment === 'online' ? 'Đơn hàng đã ghi nhận. Cổng thanh toán thật cần kết nối backend.' : 'Đặt hàng thành công. Bạn thanh toán khi nhận hàng.';
  });
  window.addEventListener('scroll', () => $('[data-header]').classList.toggle('is-scrolled', window.scrollY > 24), { passive: true });
  updateAccountButton();
  renderCart();
*/
