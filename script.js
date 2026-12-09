// Loader tương thích cho entry point cũ; toàn bộ logic hiện nằm trong core.js.
const dataScript = document.createElement('script');
dataScript.src = 'data.js';
dataScript.onload = () => { const coreScript = document.createElement('script'); coreScript.src = 'core.js'; document.body.append(coreScript); };
document.body.append(dataScript);
/*
  'use strict';

  const select = selector => document.querySelector(selector);
  const selectAll = selector => [...document.querySelectorAll(selector)];
// The live storefront uses app.js. This file remains for compatibility with older links.
  const formatPrice = value => `${new Intl.NumberFormat('vi-VN').format(value)}đ`;
  const cards = selectAll('.product-card');
  const productsRoot = select('[data-products]');
  let cart = JSON.parse(localStorage.getItem('hanoiXuaCart') || '[]');

  const createElement = (tag, text, className) => {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    if (className) element.className = className;
    return element;
  };

  const renderCart = () => {
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    select('[data-cart-count]').textContent = count;
    select('[data-subtotal]').textContent = formatPrice(total);
    const root = select('[data-drawer-items]');
    root.replaceChildren();
    if (!cart.length) {
      root.append(createElement('p', 'Giỏ hàng của bạn đang trống.'));
      return;
    }
    cart.forEach(item => {
      const row = createElement('div', undefined, 'drawer-item');
      row.append(createElement('strong', item.name), createElement('span', `${item.quantity} × ${formatPrice(item.price)}`));
      root.append(row);
    });
  };

  const setDrawer = open => {
    const drawer = select('[data-cart-drawer]');
    drawer.classList.toggle('is-open', open);
    select('[data-scrim]').classList.toggle('is-active', open);
    drawer.setAttribute('aria-hidden', String(!open));
  };

  const showProduct = card => {
    const modal = select('[data-product-modal]');
    const content = select('[data-product-content]');
    const name = card.querySelector('h3').textContent;
    const category = card.querySelector('.category').textContent;
    const price = Number(card.dataset.price);
    const description = card.dataset.category === 'tra'
      ? 'Trà gạo lứt lá sen Hà Nội Xưa, sản phẩm trà thảo mộc đang có trên website.'
      : 'Thức quà truyền thống được giới thiệu trong danh mục sản phẩm Hà Nội Xưa.';
    content.replaceChildren();
    const image = document.createElement('img');
    image.src = card.querySelector('img').src;
    image.alt = name;
    const details = createElement('div', undefined, 'product-detail-copy');
    details.append(createElement('p', category, 'category'), createElement('h2', name), createElement('strong', formatPrice(price), 'detail-price'), createElement('p', description), createElement('p', 'Thông tin thành phần, bảo quản và giao hàng sẽ được cập nhật theo dữ liệu chính thức.'), createElement('button', 'THÊM VÀO GIỎ', 'button button-dark'));
    const addButton = details.lastElementChild;
    addButton.dataset.product = card.querySelector('.add-cart').dataset.product;
    addButton.dataset.price = price;
    content.append(image, details);
    modal.showModal();
  };

  const addToCart = button => {
    const name = button.dataset.product;
    const price = Number(button.dataset.price);
    const item = cart.find(entry => entry.name === name);
    if (item) item.quantity += 1;
    else cart.push({ name, price, quantity: 1 });
    localStorage.setItem('hanoiXuaCart', JSON.stringify(cart));
    renderCart();
    setDrawer(true);
  };

  const setAuthMode = mode => {
    const register = mode === 'register';
    select('[data-auth-title]').textContent = register ? 'Tạo tài khoản mới' : 'Chào mừng trở lại';
    select('[data-auth-submit]').textContent = register ? 'ĐĂNG KÝ' : 'ĐĂNG NHẬP';
    select('.register-field').hidden = !register;
    selectAll('[data-auth-tab]').forEach(tab => tab.classList.toggle('is-active', tab.dataset.authTab === mode));
    select('[data-auth-form]').dataset.mode = mode;
  };

  select('[data-menu]').addEventListener('click', () => {
    const nav = select('[data-mobile-nav]');
    const open = nav.classList.toggle('is-open');
    select('[data-menu]').setAttribute('aria-expanded', String(open));
  });
  select('[data-cart]').addEventListener('click', () => setDrawer(true));
  select('[data-close-cart]').addEventListener('click', () => setDrawer(false));
  select('[data-scrim]').addEventListener('click', () => setDrawer(false));
  select('[data-close-product]').addEventListener('click', () => select('[data-product-modal]').close());
  select('[data-auth]').addEventListener('click', () => select('[data-auth-modal]').showModal());
  select('[data-close-auth]').addEventListener('click', () => select('[data-auth-modal]').close());
  select('[data-close-checkout]').addEventListener('click', () => select('[data-checkout-modal]').close());
  selectAll('[data-auth-tab]').forEach(tab => tab.addEventListener('click', () => setAuthMode(tab.dataset.authTab)));

  productsRoot.addEventListener('click', event => {
    const button = event.target.closest('.add-cart, .quick-view');
    const card = event.target.closest('.product-card');
    if (button && button.classList.contains('add-cart')) addToCart(button);
    else if (button && card) showProduct(card);
    else if (card) showProduct(card);
  });
  select('[data-product-modal]').addEventListener('click', event => {
    if (event.target === event.currentTarget) event.currentTarget.close();
    const button = event.target.closest('.product-detail-copy .button');
    if (button) { addToCart(button); select('[data-product-modal]').close(); }
  });
  select('.filter-tabs').addEventListener('click', event => {
    const button = event.target.closest('[data-filter]');
    if (!button) return;
    selectAll('[data-filter]').forEach(tab => tab.classList.toggle('is-active', tab === button));
    cards.forEach(card => { card.hidden = button.dataset.filter !== 'all' && card.dataset.category !== button.dataset.filter; });
  });
  select('[data-sort]').addEventListener('change', event => {
    const direction = event.target.value;
    const sorted = [...cards].sort((a, b) => direction === 'high' ? Number(b.dataset.price) - Number(a.dataset.price) : Number(a.dataset.price) - Number(b.dataset.price));
    sorted.forEach(card => productsRoot.append(card));
  });
  select('[data-search]').addEventListener('input', event => {
    const query = event.target.value.trim().toLocaleLowerCase('vi');
    cards.forEach(card => { card.hidden = Boolean(query) && !card.textContent.toLocaleLowerCase('vi').includes(query); });
  });
  select('[data-checkout]').addEventListener('click', () => { if (cart.length) { setDrawer(false); select('[data-checkout-modal]').showModal(); } });
  selectAll('input[name="payment"]').forEach(input => input.addEventListener('change', event => { select('[data-online-payment]').hidden = event.target.value !== 'online'; }));
  select('[data-auth-form]').addEventListener('submit', event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const accounts = JSON.parse(localStorage.getItem('hanoiXuaAccounts') || '[]');
    const email = String(data.email).trim().toLowerCase();
    const message = select('[data-auth-message]');
    if (event.currentTarget.dataset.mode === 'register') {
      if (accounts.some(account => account.email === email)) message.textContent = 'Email này đã được đăng ký.';
      else { accounts.push({ name: String(data.name).trim(), email, password: String(data.password) }); localStorage.setItem('hanoiXuaAccounts', JSON.stringify(accounts)); message.textContent = 'Đăng ký thành công trên thiết bị này.'; }
    } else message.textContent = accounts.some(account => account.email === email && account.password === String(data.password)) ? 'Đăng nhập thành công.' : 'Email hoặc mật khẩu chưa đúng.';
  });
  select('[data-checkout-form]').addEventListener('submit', event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const order = { customer: data, items: cart, total: cart.reduce((sum, item) => sum + item.price * item.quantity, 0), createdAt: new Date().toISOString() };
    localStorage.setItem('hanoiXuaLastOrder', JSON.stringify(order));
    cart = [];
    localStorage.setItem('hanoiXuaCart', '[]');
    renderCart();
    select('[data-checkout-message]').textContent = data.payment === 'online' ? 'Đơn hàng đã ghi nhận. Cổng thanh toán thật cần kết nối backend.' : 'Đặt hàng thành công. Bạn thanh toán khi nhận hàng.';
  });
  window.addEventListener('scroll', () => select('[data-header]').classList.toggle('is-scrolled', window.scrollY > 24), { passive: true });
  setAuthMode('login');
  renderCart();
})();(() => {
  const header = document.querySelector('[data-header]');
  const menuButton = document.querySelector('[data-menu]');
  const mobileNav = document.querySelector('[data-mobile-nav]');
  const drawer = document.querySelector('[data-cart-drawer]');
  const scrim = document.querySelector('[data-scrim]');
  const cartCount = document.querySelector('[data-cart-count]');
  const drawerItems = document.querySelector('[data-drawer-items]');
  const subtotal = document.querySelector('[data-subtotal]');
  const products = [...document.querySelectorAll('.product-card')];
  let cart = [];

    const formatPrice = value => `${new Intl.NumberFormat('vi-VN').format(value)}đ`;
    const productCards = [...document.querySelectorAll('.product-card')];
    const productsRoot = document.querySelector('[data-products]');
    let cart = JSON.parse(localStorage.getItem('hanoiXuaCart') || '[]');
  
    const saveCart = () => localStorage.setItem('hanoiXuaCart', JSON.stringify(cart));
  
    const createElement = (tag, text, className) => {
      const element = document.createElement(tag);
      if (text !== undefined) element.textContent = text;
      if (className) element.className = className;
      return element;
    };
  
    const renderCart = () => {
      const count = cart.reduce((total, item) => total + item.quantity, 0);
      const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
      cartCount.textContent = count;
      subtotal.textContent = formatPrice(total);
      drawerItems.innerHTML = cart.length
        ? cart.map(item => `<div class="drawer-item"><strong>${item.name}</strong><span>${item.quantity} × ${formatPrice(item.price)}</span></div>`).join('')
        : '<p>Giỏ hàng của bạn đang trống.</p>';
    };
  
    const setDrawer = open => {
      drawer.classList.toggle('is-open', open);
      scrim.classList.toggle('is-active', open);
      drawer.setAttribute('aria-hidden', String(!open));
      document.body.classList.toggle('drawer-open', open);
    };
  
    menuButton.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('is-open');
      menuButton.setAttribute('aria-expanded', String(open));
    });
  
    document.querySelector('[data-cart]').addEventListener('click', () => setDrawer(true));
    document.querySelector('[data-close-cart]').addEventListener('click', () => setDrawer(false));
    scrim.addEventListener('click', () => setDrawer(false));
  
    productsRoot.addEventListener('click', event => {
      const addButton = event.target.closest('.add-cart');
      if (!addButton) return;
      const name = addButton.dataset.product;
      const price = Number(addButton.dataset.price);
      const item = cart.find(entry => entry.name === name);
      if (item) item.quantity += 1;
      else cart.push({ name, price, quantity: 1 });
      saveCart();
      renderCart();
      setDrawer(true);
    });
  
    const showProduct = card => {
      // Implementation for showing product details
    };
  
    const setAuthMode = mode => {
      // Implementation for setting authentication mode
    };
  
    // Additional event listeners and logic...
  
    renderCart();
  })();
  const formatPrice = value =>
    `${new Intl.NumberFormat('vi-VN').format(value)}đ`;
  const renderCart = () => {
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    cartCount.textContent = count;
    subtotal.textContent = formatPrice(total);
    drawerItems.innerHTML = cart.length
      ? cart
          .map(
            item =>
              `<div class="drawer-item"><strong>${item.name}</strong><span>${item.quantity} × ${formatPrice(item.price)}</span></div>`,
          )
          .join('')
      : '<p>Giỏ hàng của bạn đang trống.</p>';
  };
  const setDrawer = open => {
    drawer.classList.toggle('is-open', open);
    scrim.classList.toggle('is-active', open);
    drawer.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('drawer-open', open);
  };
  menuButton.addEventListener('click', () => {
    const open = mobileNav.classList.toggle('is-open');
    menuButton.setAttribute('aria-expanded', String(open));
  });
  document.querySelector('[data-cart]').addEventListener('click', () => setDrawer(true));
  document.querySelector('[data-close-cart]').addEventListener('click', () => setDrawer(false));
  scrim.addEventListener('click', () => setDrawer(false));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      setDrawer(false);
    }
  });
  document.querySelector('[data-products]').addEventListener('click', event => {
    const button = event.target.closest('.add-cart');
    if (!button) return;
    const found = cart.find(item => item.name === button.dataset.product);
    if (found) {
      found.quantity += 1;
    } else {
      cart.push({
        name: button.dataset.product,
        price: Number(button.dataset.price),
        quantity: 1,
      });
    }
    renderCart();
    setDrawer(true);
  });
  document.querySelector('.filter-tabs').addEventListener('click', event => {
    const button = event.target.closest('[data-filter]');
    if (!button) return;
    document.querySelectorAll('[data-filter]').forEach(item =>
      item.classList.toggle('is-active', item === button),
    );
    products.forEach(product => {
      product.hidden =
        button.dataset.filter !== 'all' &&
        product.dataset.category !== button.dataset.filter;
    });
  });
  document.querySelector('[data-sort]').addEventListener('change', event => {
    const direction = event.target.value;
    const sorted = [...products].sort((a, b) =>
      direction === 'high'
        ? b.dataset.price - a.dataset.price
        : a.dataset.price - b.dataset.price,
    );
    if (direction === 'featured') {
      sorted.sort((a, b) => products.indexOf(a) - products.indexOf(b));
    }
    sorted.forEach(product =>
      document.querySelector('[data-products]').append(product),
    );
  });
  window.addEventListener(
    'scroll',
    () => header.classList.toggle('is-scrolled', window.scrollY > 24),
    { passive: true },
  );
  renderCart();
})();
*/