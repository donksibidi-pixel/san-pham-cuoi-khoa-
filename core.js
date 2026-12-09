(() => {
  'use strict';
  // Catalog và danh mục dùng chung cho bộ render của tất cả các trang.
  const catalog = window.HanoiXua.products;
  const categories = window.HanoiXua.categories;
  const pageName = location.pathname.split('/').pop().replace('.html', '') || document.body.dataset.page || 'home';
  const page = ['index', 'live', 'store'].includes(pageName) ? 'home' : pageName;
  // Định dạng toàn bộ giá tiền theo chuẩn Việt Nam.
  const money = value => `${new Intl.NumberFormat('vi-VN').format(value)}đ`;
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { showToast('Trình duyệt không thể lưu dữ liệu trên thiết bị này.'); } };
  let cart = read('hanoiXuaCart', []);
  let wishlist = read('hanoiXuaWishlist', []);
  let session = read('hanoiXuaSession', null);

  // Tìm sản phẩm bằng id ổn định hoặc slug được dùng trên URL.
  const productById = id => catalog.find(product => product.id === id || product.slug === id);
  const escapeHtml = value => String(value).replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#039;', '"': '&quot;' }[char]));
  const currentCount = () => cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = () => cart.reduce((total, item) => total + item.price * item.quantity, 0);

  // Hiển thị phản hồi nhanh mà không chặn trải nghiệm bằng alert().

  function showToast(message) {
    document.querySelector('.toast')?.remove();
    const toast = document.createElement('div'); toast.className = 'toast'; toast.textContent = message;
    document.body.append(toast);
    window.setTimeout(() => toast.remove(), 3200);
  }
  // Giữ markup product card thống nhất ở trang chủ, shop, yêu thích và sản phẩm liên quan.

  function productCard(product, index = 0) {
    const saved = wishlist.includes(product.id);
    return `<article class="product-card" data-product-card="${product.id}" style="animation-delay:${index * 55}ms"><div class="product-image">${product.badge ? `<span class="badge">${escapeHtml(product.badge)}</span>` : ''}<img loading="lazy" src="${product.images[0]}" alt="${escapeHtml(product.name)}"><button class="wish ${saved ? 'is-saved' : ''}" type="button" data-wishlist="${product.id}" aria-label="${saved ? 'Bỏ khỏi' : 'Thêm vào'} yêu thích">${saved ? '♥' : '♡'}</button></div><div class="product-meta"><p class="product-category">${escapeHtml(product.categoryLabel)}</p><h3><a href="product.html?id=${product.id}">${escapeHtml(product.name)}</a></h3><div class="price">${money(product.price)}${product.compareAtPrice ? `<del class="old-price">${money(product.compareAtPrice)}</del>` : ''}</div><div class="card-actions"><button class="quick-add" type="button" data-add="${product.id}">THÊM VÀO GIỎ</button></div></div></article>`;
  }
  // Đưa một danh sách sản phẩm vào bất kỳ product grid nào.

  function renderCards(root, items) { root.innerHTML = items.map(productCard).join(''); }
  // Lưu trạng thái giỏ hàng để dữ liệu còn nguyên khi tải lại hoặc chuyển trang.

  function saveCart() { write('hanoiXuaCart', cart); updateCartUI(); }

  function updateCartUI() { document.querySelectorAll('[data-cart-count]').forEach(node => node.textContent = currentCount()); }

  function addToCart(id, quantity = 1) { const product = productById(id); if (!product || !product.stock) return showToast('Sản phẩm hiện chưa sẵn sàng.');
    const item = cart.find(entry => entry.id === id); if (item) item.quantity += quantity; else cart.push({ id, name: product.name, price: product.price, image: product.images[0], quantity }); saveCart(); showToast(`Đã thêm “${product.name}” vào giỏ hàng.`); openDrawer(true); }

  function toggleWishlist(id) { wishlist = wishlist.includes(id) ? wishlist.filter(item => item !== id) : [...wishlist, id]; write('hanoiXuaWishlist', wishlist);
    document.querySelectorAll(`[data-wishlist="${id}"]`).forEach(button => { const saved = wishlist.includes(id); button.classList.toggle('is-saved', saved); button.textContent = saved ? '♥' : '♡'; }); showToast(wishlist.includes(id) ? 'Đã lưu vào danh sách yêu thích.' : 'Đã bỏ khỏi danh sách yêu thích.'); }

  // Khung giao diện dùng chung: header, footer, cart drawer và dialog tài khoản/checkout.

  function header() { return `<div class="topbar"><div class="container"><span>Đặc sản chuẩn vị Việt</span><span>Hotline: <strong>0961 545 889</strong> · Miễn phí giao hàng từ 500.000đ</span></div></div><header class="site-header" data-header><div class="container header-main"><button class="menu-toggle" type="button" data-menu aria-label="Mở menu" aria-expanded="false">☰</button><a class="brand" href="index.html"><img class="brand-logo" src="https://hanoixua.com.vn/wp-content/uploads/2015/03/logo-hanoixua.png" alt="Hà Nội Xưa"><span><strong>HÀ NỘI XƯA</strong><small>HƯƠNG VỊ QUÊ NHÀ</small></span></a><label class="header-search"><span class="sr-only">Tìm kiếm sản phẩm</span><input type="search" placeholder="Tìm kiếm sản phẩm..." data-global-search><button class="icon-button" type="button" data-focus-search aria-label="Tìm kiếm">⌕</button></label><a class="account-link" href="account.html">${session ? escapeHtml(session.name || session.email) : 'Tài khoản'}</a><button class="cart-button" type="button" data-cart aria-label="Mở giỏ hàng"><span class="cart-icon">▱</span><span class="count" data-cart-count>${currentCount()}</span></button></div><nav class="main-nav"><div class="container nav-inner"><a href="index.html" class="${page === 'home' ? 'active' : ''}">TRANG CHỦ</a><a href="shop.html" class="${page === 'shop' ? 'active' : ''}">CỬA HÀNG</a><a href="contact.html" class="${page === 'contact' ? 'active' : ''}">CÂU CHUYỆN</a><a href="wishlist.html" class="${page === 'wishlist' ? 'active' : ''}">YÊU THÍCH</a><a href="contact.html#contact">LIÊN HỆ</a></div></nav><div class="mobile-nav" data-mobile-nav><a href="index.html">TRANG CHỦ</a><a href="shop.html">CỬA HÀNG</a><a href="contact.html">CÂU CHUYỆN</a><a href="wishlist.html">YÊU THÍCH</a><a href="account.html">TÀI KHOẢN</a></div></header>`; }

  function footer() { return `<footer class="site-footer" id="contact"><div class="container footer-grid"><div><a class="brand" href="index.html"><img class="brand-logo" src="https://hanoixua.com.vn/wp-content/uploads/2015/03/logo-hanoixua.png" alt="Hà Nội Xưa"><span><strong>HÀ NỘI XƯA</strong><small>HƯƠNG VỊ QUÊ NHÀ</small></span></a><p>Gìn giữ hương vị truyền thống<br>cho cuộc sống hiện đại.</p></div><div><h3>Khám phá</h3><a href="shop.html">Cửa hàng</a><a href="contact.html">Câu chuyện</a><a href="wishlist.html">Yêu thích</a></div><div><h3>Hỗ trợ</h3><a href="account.html">Tài khoản</a><a href="orders.html">Đơn hàng</a><a href="contact.html#faq">Câu hỏi thường gặp</a></div><div><h3>Liên hệ</h3><p>0961 545 889</p><p>hanoixua1989@gmail.com</p><p>Hà Nội, Việt Nam</p></div></div><div class="container copyright">© 2026 Hà Nội Xưa · Frontend prototype, chưa kết nối backend.</div></footer>`; }
   function drawer() { return `<div class="drawer-backdrop" data-drawer-backdrop></div><aside class="cart-drawer" data-drawer aria-hidden="true"><div class="drawer-head"><h2>Giỏ hàng</h2><button class="drawer-close" type="button" data-close-drawer aria-label="Đóng giỏ hàng">×</button></div><div class="drawer-items" data-drawer-items></div><div><div class="drawer-total"><span>Tạm tính</span><strong data-cart-total>${money(cartTotal())}</strong></div><button class="button button-dark" style="width:100%" type="button" data-open-checkout>TIẾN HÀNH THANH TOÁN</button></div></aside>`; }

  function renderDrawer() { const root = document.querySelector('[data-drawer-items]'); if (!root) return; root.innerHTML = cart.length ? cart.map(item => `<div class="drawer-item"><img src="${item.image}" alt=""><div><strong>${escapeHtml(item.name)}</strong><small>${item.quantity} × ${money(item.price)}</small><button type="button" data-remove="${item.id}">Xóa</button></div><strong>${money(item.price * item.quantity)}</strong></div>`).join('') : '<div class="empty-state"><p>Giỏ hàng của bạn đang trống.</p><a class="text-link" href="shop.html">Khám phá sản phẩm →</a></div>';
    document.querySelector('[data-cart-total]').textContent = money(cartTotal()); }

  function openDrawer(open) { const drawer = document.querySelector('[data-drawer]'); drawer.classList.toggle('is-open', open);
    document.querySelector('[data-drawer-backdrop]').classList.toggle('is-open', open); drawer.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('is-locked', open); if (open) renderDrawer(); }


  function authModal() { return `<dialog class="modal" data-auth-modal><button class="modal-close" data-close-auth type="button">×</button><div class="modal-inner"><div class="tabs"><button class="is-active" data-auth-tab="login" type="button">Đăng nhập</button><button data-auth-tab="register" type="button">Đăng ký</button></div><form data-auth-form data-mode="login"><h2 data-auth-title>Chào mừng trở lại</h2><label>Email<input type="email" name="email" required autocomplete="email"></label><label>Mật khẩu<input type="password" name="password" minlength="6" required autocomplete="current-password"></label><label data-register-field hidden>Họ và tên<input name="name" autocomplete="name"></label><label data-register-field hidden>Số điện thoại<input name="phone" type="tel" pattern="[0-9 +().-]{9,}" autocomplete="tel"></label><button class="button button-dark" style="width:100%" data-auth-submit>ĐĂNG NHẬP</button><p class="form-message" data-auth-message role="status"></p></form></div></dialog>`; }

  function checkoutModal() { return `<dialog class="modal" data-checkout-modal><button class="modal-close" data-close-checkout type="button">×</button><div class="modal-inner"><p class="eyebrow">Thanh toán demo</p><h2>Thông tin nhận hàng</h2><form data-checkout-form><label>Họ và tên<input name="name" required autocomplete="name"></label><label>Số điện thoại<input name="phone" type="tel" required pattern="[0-9 +().-]{9,}" autocomplete="tel"></label><label>Địa chỉ nhận hàng<textarea name="address" rows="3" required autocomplete="street-address"></textarea></label><fieldset><legend>Phương thức thanh toán</legend><label><input type="radio" name="payment" value="cod" checked> Thanh toán khi nhận hàng</label><label><input type="radio" name="payment" value="online"> Thanh toán trực tuyến (chưa kết nối)</label></fieldset><button class="button button-dark" style="width:100%">XÁC NHẬN ĐẶT HÀNG</button><p class="form-message" data-checkout-message role="status"></p></form></div></dialog>`; }

  function setupShell() { document.querySelector('#site').innerHTML = header();
    document.querySelector('#footer').innerHTML = footer();
    document.body.insertAdjacentHTML('beforeend', drawer() + authModal() + checkoutModal()); renderDrawer(); }

  // Bộ render sẽ dựng lại nội dung nếu HTML cũ không có marker của kiến trúc mới.

  function renderHome() { let root = document.querySelector('[data-home-products]'); if (!root) { const main = document.querySelector('main'); main.innerHTML = `<section class="hero"><div class="container hero-content"><p class="eyebrow">Modern Vietnamese heritage</p><h1>Hương vị của Hà Nội,<br><em>kể lại hôm nay.</em></h1><p>Những thức quà được chọn lọc kỹ lưỡng, làm chỉn chu và gửi đi như một lời thương.</p><div class="hero-actions"><a class="button button-gold" href="shop.html">KHÁM PHÁ SẢN PHẨM <span>→</span></a><a class="text-link light-link" href="#story">Câu chuyện Hà Nội Xưa <span>↗</span></a></div></div></section><section class="section" id="story"><div class="container split"><div class="image-frame tall"><img src="https://hanoixua.com.vn/wp-content/uploads/2020/01/cau-truyen-ha-noi-xua.png" alt="Câu chuyện thương hiệu Hà Nội Xưa"></div><div class="copy"><p class="eyebrow">01 / Câu chuyện thương hiệu</p><h2>Từ ký ức xưa,<br><em>gửi đến hôm nay</em></h2><p>Ô mai, trà, nông sản sấy và những món quà thân thuộc được kể lại bằng một ngôn ngữ tinh tế, gần gũi với đời sống hiện đại.</p><a class="text-link" href="contact.html">Tìm hiểu thêm <span>→</span></a></div></div></section><section class="section collection"><div class="container"><div class="section-head"><div><p class="eyebrow">02 / Tuyển chọn</p><h2>Những vị được yêu thích</h2></div><a class="text-link" href="shop.html">Xem toàn bộ <span>→</span></a></div><div class="product-grid" data-home-products></div></div></section><section class="standards"><div class="container"><div class="section-head centered"><div><p class="eyebrow">03 / Tiêu chuẩn</p><h2>Từ nguyên liệu<br>đến món quà</h2></div></div><div class="standard-grid"><div><b>01</b><h3>Chọn nguồn</h3><p>Nguyên liệu được tuyển chọn theo mùa.</p></div><div><b>02</b><h3>Giữ vị</h3><p>Tôn trọng cách làm truyền thống.</p></div><div><b>03</b><h3>Đóng gói</h3><p>Một món quà đẹp để trao gửi.</p></div><div><b>04</b><h3>Giao đi</h3><p>Thông tin rõ ràng, trải nghiệm nhẹ nhàng.</p></div></div></div></section>`; root = document.querySelector('[data-home-products]'); } if (root) renderCards(root, catalog.filter(item => item.featured).slice(0, 4)); }

  function renderShop() { let root = document.querySelector('[data-shop-products]'); if (!root) { document.querySelector('main').innerHTML = `<section class="page-intro"><div class="container"><p class="eyebrow">Hà Nội Xưa / Shop</p><h1>Tuyển chọn<br><em>hương vị quê nhà</em></h1><p>Những món quà Việt có câu chuyện, được chọn để thưởng thức và trao tặng.</p></div></section><section class="section shop-section"><div class="container"><div class="shop-toolbar"><div class="filters" data-filters></div><div class="toolbar-right"><label class="search-field"><input type="search" placeholder="Tìm sản phẩm..." data-search></label><label class="sort-field">Sắp xếp<select data-sort><option value="featured">Nổi bật</option><option value="low">Giá thấp đến cao</option><option value="high">Giá cao đến thấp</option></select></label></div></div><p class="result-count" data-result-count></p><div class="product-grid shop-grid" data-shop-products></div><div class="empty-state" data-empty hidden><h2>Chưa tìm thấy món phù hợp</h2></div></div></section>`; root = document.querySelector('[data-shop-products]'); } const filters = document.querySelector('[data-filters]'); filters.innerHTML = categories.map(category => `<button class="filter-button ${category.id === 'all' ? 'is-active' : ''}" data-category="${category.id}">${category.label}</button>`).join('');
    let active = 'all';
    const update = () => { const query = document.querySelector('[data-search]').value.trim().toLocaleLowerCase('vi');
    const direction = document.querySelector('[data-sort]').value;
    let items = catalog.filter(product => (active === 'all' || product.category === active) && (!query || `${product.name} ${product.categoryLabel} ${product.keywords}`.toLocaleLowerCase('vi').includes(query))); if (direction === 'low') items.sort((a, b) => a.price - b.price); if (direction === 'high') items.sort((a, b) => b.price - a.price); renderCards(root, items);
    document.querySelector('[data-result-count]').textContent = `${items.length} sản phẩm`;
    document.querySelector('[data-empty]').hidden = items.length > 0; }; filters.addEventListener('click', event => { const button = event.target.closest('[data-category]'); if (!button) return; active = button.dataset.category; filters.querySelectorAll('button').forEach(item => item.classList.toggle('is-active', item === button)); update(); });
    document.querySelector('[data-search]').addEventListener('input', update);
    document.querySelector('[data-sort]').addEventListener('change', update); update(); }

  function renderProduct() { const root = document.querySelector('[data-product-detail]'); if (!root) return;
    const product = productById(new URLSearchParams(location.search).get('id')); if (!product) { root.innerHTML = '<div class="empty-state"><h2>Không tìm thấy sản phẩm</h2><p>Liên kết sản phẩm này không tồn tại hoặc đã được thay đổi.</p><a class="button button-dark" href="shop.html">VỀ CỬA HÀNG</a></div>'; return; } document.title = `${product.name} | Hà Nội Xưa`; root.innerHTML = `<div class="product-detail"><div><div class="gallery-main"><img data-gallery-image src="${product.images[0]}" alt="${escapeHtml(product.name)}"></div><div class="thumbs">${product.images.map((image, index) => `<button class="${index === 0 ? 'is-active' : ''}" type="button" data-image="${image}"><img src="${image}" alt="Ảnh ${index + 1} của ${escapeHtml(product.name)}"></button>`).join('')}</div></div><div class="product-info"><p class="eyebrow">${escapeHtml(product.categoryLabel)}</p><h1>${escapeHtml(product.name)}</h1><div class="rating">★★★★★ <span>(${product.reviews} đánh giá)</span></div><div class="detail-price">${money(product.price)} ${product.compareAtPrice ? `<del class="old-price">${money(product.compareAtPrice)}</del>` : ''}</div><p>${escapeHtml(product.description)}</p><dl class="info-list"><div><dt>Khối lượng</dt><dd>${product.weight}</dd></div><div><dt>Nguồn gốc</dt><dd>${product.origin}</dd></div><div><dt>Tình trạng</dt><dd>${product.stock > 0 ? 'Còn hàng' : 'Hết hàng'}</dd></div><div><dt>Giao hàng</dt><dd>Demo theo khu vực</dd></div></dl><div class="purchase-row"><div class="quantity"><button type="button" data-quantity-minus>-</button><output data-quantity>1</output><button type="button" data-quantity-plus>+</button></div><button class="button button-dark" data-product-add="${product.id}" type="button">THÊM VÀO GIỎ</button></div><div class="accordions"><details open><summary>Mô tả sản phẩm</summary><p>${escapeHtml(product.shortDescription)}</p></details><details><summary>Thành phần</summary><p>${product.ingredients.join(' · ')}</p></details><details><summary>Giao hàng & đổi trả</summary><p>Thông tin vận chuyển và đổi trả cần được xác nhận theo chính sách backend khi triển khai thật.</p></details></div></div></div><section class="section related"><div class="section-head"><h2>Có thể bạn sẽ thích</h2><a class="text-link" href="shop.html">Xem thêm →</a></div><div class="product-grid">${catalog.filter(item => item.id !== product.id && item.category === product.category).slice(0, 4).map(productCard).join('')}</div></section>`; }

  function renderWishlist() { const root = document.querySelector('[data-wishlist-products]'); if (!root) return;
    const items = catalog.filter(product => wishlist.includes(product.id)); renderCards(root, items);
    document.querySelector('[data-wishlist-empty]').hidden = items.length > 0; }

  function enhanceContact() { const main = document.querySelector('main'); if (!main || document.querySelector('[data-brand-story]')) return;
    const faq = main.querySelector('.faq');
    const story = document.createElement('section'); story.className = 'brand-story section'; story.dataset.brandStory = ''; story.innerHTML = '<div class="container story-editorial"><div class="story-number">01</div><div><p class="eyebrow">Câu chuyện Hà Nội Xưa</p><h2>Mỗi món quà là một<br><em>mảnh ký ức được giữ lại</em></h2><p>Hà Nội Xưa bắt đầu từ mong muốn đưa những hương vị thân thuộc trở lại trong nhịp sống hiện đại. Từ vị mận chua cay, chén trà thảo mộc đến chiếc kẹo lạc giòn thơm, mỗi sản phẩm được chọn như một cách kể chuyện về người làm, mùa vụ và những lần sum họp.</p><p>Chúng mình tin một món quà đẹp không cần ồn ào. Chỉ cần đủ chân thành để người nhận mở ra và nhớ đến một nơi.</p></div><div class="story-signature">Hương vị quê nhà<br><span>Since 1989 · Hà Nội Xưa</span></div></div>'; faq?.before(story); }

  function renderAccount() { const root = document.querySelector('[data-account-content]'); if (!root) return; if (!session) { root.innerHTML = `<div class="form-card"><p class="eyebrow">Frontend demo account</p><h2>Đăng nhập để tiếp tục</h2><p class="note">Tài khoản demo được lưu trên thiết bị này bằng localStorage. Không dùng mật khẩu thật.</p><button class="button button-dark" data-open-auth>ĐĂNG NHẬP / ĐĂNG KÝ</button></div>`; return; } root.innerHTML = `<nav class="account-nav"><strong>${escapeHtml(session.name || session.email)}</strong><a class="active" href="account.html">Thông tin cá nhân</a><a href="orders.html">Đơn hàng</a><a href="wishlist.html">Yêu thích</a><button data-logout>Đăng xuất</button></nav><form class="form-card" data-profile-form><p class="eyebrow">Thông tin cá nhân</p><h2>Cập nhật hồ sơ</h2><label>Họ và tên<input name="name" value="${escapeHtml(session.name || '')}" required></label><label>Email<input name="email" value="${escapeHtml(session.email || '')}" readonly></label><label>Số điện thoại<input name="phone" value="${escapeHtml(session.phone || '')}" type="tel"></label><label>Địa chỉ nhận hàng<textarea name="address" rows="3">${escapeHtml(session.address || '')}</textarea></label><button class="button button-dark">LƯU THÔNG TIN</button><p class="form-message" data-profile-message role="status"></p></form>`; }

  function renderOrders() { const root = document.querySelector('[data-orders-content]'); if (!root) return;
    const orders = read('hanoiXuaOrders', []); root.innerHTML = session && orders.length ? `<div class="order-list">${orders.map(order => `<article class="order-row"><div><strong>${order.id}</strong><small>${new Date(order.createdAt).toLocaleDateString('vi-VN')} · ${order.items.length} sản phẩm</small></div><strong>${money(order.total)}</strong></article>`).join('')}</div>` : '<div class="empty-state"><h2>Chưa có đơn hàng</h2><p>Đơn hàng demo sau checkout sẽ xuất hiện tại đây.</p><a class="button button-dark" href="shop.html">KHÁM PHÁ SẢN PHẨM</a></div>'; }


  function bindEvents() { document.addEventListener('click', event => { const add = event.target.closest('[data-add]'); if (add) addToCart(add.dataset.add);
    const wish = event.target.closest('[data-wishlist]'); if (wish) toggleWishlist(wish.dataset.wishlist); if (event.target.closest('[data-cart]')) openDrawer(true); if (event.target.closest('[data-close-drawer], [data-drawer-backdrop]')) openDrawer(false); if (event.target.closest('[data-menu]')) { const nav = document.querySelector('[data-mobile-nav]');
    const open = nav.classList.toggle('is-open'); event.target.setAttribute('aria-expanded', String(open)); } const remove = event.target.closest('[data-remove]'); if (remove) { cart = cart.filter(item => item.id !== remove.dataset.remove); saveCart(); renderDrawer(); } const auth = event.target.closest('[data-open-auth]'); if (auth) document.querySelector('[data-auth-modal]').showModal();
    const logout = event.target.closest('[data-logout]'); if (logout) { session = null; localStorage.removeItem('hanoiXuaSession'); location.reload(); } const thumb = event.target.closest('[data-image]'); if (thumb) { document.querySelector('[data-gallery-image]').src = thumb.dataset.image;
    document.querySelectorAll('[data-image]').forEach(item => item.classList.toggle('is-active', item === thumb)); } const detailAdd = event.target.closest('[data-product-add]'); if (detailAdd) { addToCart(detailAdd.dataset.product, Number(document.querySelector('[data-quantity]').value || document.querySelector('[data-quantity]').textContent)); } if (event.target.closest('[data-quantity-plus]')) { const output = document.querySelector('[data-quantity]'); output.textContent = Math.min(10, Number(output.textContent) + 1); } if (event.target.closest('[data-quantity-minus]')) { const output = document.querySelector('[data-quantity]'); output.textContent = Math.max(1, Number(output.textContent) - 1); } });
    document.addEventListener('click', event => { const card = event.target.closest('[data-product-card]'); if (!card || event.target.closest('a, button')) return; location.href = `product.html?id=${card.dataset.productCard}`; });
    document.querySelector('[data-open-checkout]')?.addEventListener('click', () => { if (!cart.length) return showToast('Giỏ hàng đang trống.'); openDrawer(false);
    document.querySelector('[data-checkout-modal]').showModal(); });
    document.addEventListener('keydown', event => { if (event.key === 'Escape') openDrawer(false); });
    document.querySelector('[data-focus-search]')?.addEventListener('click', () => document.querySelector('[data-global-search]').focus());
    document.querySelector('[data-global-search]')?.addEventListener('keydown', event => { if (event.key === 'Enter' && event.target.value.trim()) location.href = `shop.html?search=${encodeURIComponent(event.target.value.trim())}`; });
    document.querySelector('[data-auth-form]')?.addEventListener('submit', event => { event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const accounts = read('hanoiXuaAccounts', []);
    const email = data.email.trim().toLowerCase();
    const message = document.querySelector('[data-auth-message]'); if (event.currentTarget.dataset.mode === 'register') { if (accounts.some(account => account.email === email)) message.textContent = 'Email này đã được đăng ký.'; else { const account = { name: data.name.trim(), email, phone: data.phone || '', address: '' }; accounts.push(account); write('hanoiXuaAccounts', accounts); session = account; write('hanoiXuaSession', session); message.textContent = 'Đăng ký thành công trên thiết bị này.'; setTimeout(() => location.reload(), 700); } } else { const account = accounts.find(item => item.email === email); if (!account) message.textContent = 'Chưa tìm thấy tài khoản demo này.'; else { session = account; write('hanoiXuaSession', session); message.textContent = 'Đăng nhập thành công.'; setTimeout(() => location.reload(), 700); } } });
    document.querySelectorAll('[data-auth-tab]').forEach(tab => tab.addEventListener('click', () => { const register = tab.dataset.authTab === 'register';
    document.querySelector('[data-auth-form]').dataset.mode = register ? 'register' : 'login';
    document.querySelector('[data-auth-title]').textContent = register ? 'Tạo tài khoản mới' : 'Chào mừng trở lại';
    document.querySelector('[data-auth-submit]').textContent = register ? 'ĐĂNG KÝ' : 'ĐĂNG NHẬP';
    document.querySelectorAll('[data-register-field]').forEach(field => field.hidden = !register);
    document.querySelectorAll('[data-auth-tab]').forEach(item => item.classList.toggle('is-active', item === tab)); }));
    document.querySelector('[data-profile-form]')?.addEventListener('submit', event => { event.preventDefault(); session = { ...session, ...Object.fromEntries(new FormData(event.currentTarget)) }; write('hanoiXuaSession', session);
    document.querySelector('[data-profile-message]').textContent = 'Đã lưu thông tin tài khoản.'; });
    document.querySelector('[data-checkout-form]')?.addEventListener('submit', event => { event.preventDefault();
    const customer = Object.fromEntries(new FormData(event.currentTarget));
    const orders = read('hanoiXuaOrders', []); orders.unshift({ id: `HX-${Date.now().toString().slice(-8)}`, customer, items: cart, total: cartTotal(), status: 'Đã đặt', createdAt: new Date().toISOString() }); write('hanoiXuaOrders', orders); cart = []; saveCart();
    document.querySelector('[data-checkout-message]').textContent = customer.payment === 'online' ? 'Đơn hàng đã ghi nhận. Cổng thanh toán thật chưa được kết nối.' : 'Đặt hàng thành công. Bạn thanh toán khi nhận hàng.'; setTimeout(() => { document.querySelector('[data-checkout-modal]').close(); location.href = 'orders.html'; }, 1200); });
    document.querySelector('[data-close-auth]')?.addEventListener('click', () => document.querySelector('[data-auth-modal]').close());
    document.querySelector('[data-close-checkout]')?.addEventListener('click', () => document.querySelector('[data-checkout-modal]').close());
    document.querySelector('[data-checkout-modal]')?.addEventListener('click', event => { if (event.target === event.currentTarget) event.currentTarget.close(); });
    document.querySelector('[data-contact-form]')?.addEventListener('submit', event => { event.preventDefault(); event.currentTarget.reset();
    document.querySelector('[data-contact-message]').textContent = 'Cảm ơn bạn. Hà Nội Xưa đã nhận được lời nhắn.'; });
    window.addEventListener('scroll', () => document.querySelector('[data-header]')?.classList.toggle('is-scrolled', scrollY > 20), { passive: true });
  }

  function cleanupLegacyMain() { if ((page === 'home' || page === 'shop') && !document.querySelector(page === 'home' ? '[data-home-products]' : '[data-shop-products]')) { document.querySelectorAll('main').forEach(node => node.remove());
    document.body.insertAdjacentHTML('afterbegin', '<main></main>'); } }

  function init() { if (!document.querySelector('link[href$="premium.css"]')) { const stylesheet = document.createElement('link'); stylesheet.rel = 'stylesheet'; stylesheet.href = 'premium.css';
    document.head.append(stylesheet); } cleanupLegacyMain();
    const existingMain = document.querySelector('main');
    document.querySelectorAll('body > .topbar, body > header, body > footer, body > aside, body > dialog, body > .scrim').forEach(node => node.remove()); if (!document.querySelector('#site')) existingMain?.insertAdjacentHTML('beforebegin', '<div id="site"></div>'); if (!document.querySelector('#footer')) document.body.insertAdjacentHTML('beforeend', '<div id="footer"></div>');
    const requiredMarker = { home: '[data-home-products]', shop: '[data-shop-products]', product: '[data-product-detail]', account: '[data-account-content]', orders: '[data-orders-content]', wishlist: '[data-wishlist-products]' }[page]; if (existingMain && requiredMarker && !document.querySelector(requiredMarker)) existingMain.innerHTML = '';
    document.querySelector('#site').innerHTML = header();
    document.querySelector('#footer').innerHTML = footer();
    document.body.insertAdjacentHTML('beforeend', drawer() + authModal() + checkoutModal()); if (page === 'home') renderHome(); if (page === 'shop') renderShop(); if (page === 'product') renderProduct(); if (page === 'wishlist') renderWishlist(); if (page === 'account') renderAccount(); if (page === 'orders') renderOrders(); if (page === 'contact') enhanceContact(); bindEvents(); renderDrawer(); }
  init();
})();

