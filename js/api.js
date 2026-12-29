(async () => {
  await window.HXready;
  const { url, key } = window.HX_CONFIG, on = Boolean(url && key);
  const { products, categories } = window.HanoiXua;
  const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const clear = () => { localStorage.removeItem('hanoiXuaAuth'); localStorage.removeItem('hanoiXuaSession'); };
  let auth = get('hanoiXuaAuth');

  async function call(path, body, extra = {}) {
    const res = await fetch(url + path, { method: body ? 'POST' : 'GET', signal: AbortSignal.timeout(8000),
      headers: { apikey: key, 'Content-Type': 'application/json', ...(auth && { Authorization: `Bearer ${auth.access_token}` }), ...extra },
      body: body && JSON.stringify(body) });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw Object.assign(new Error(data?.msg || data?.message || data?.error_description || 'Lỗi máy chủ'), { status: res.status });
    return data;
  }
  const clean = v => String(v ?? '').replace(/[<>"]/g, '');
  const toProduct = r => ({ id: r.id, slug: r.id, name: clean(r.name), category: r.category, categoryLabel: categories.find(c => c.id === r.category)?.label || '', price: r.price, compareAtPrice: r.compare_at_price || undefined, images: [clean(r.image)], shortDescription: clean(r.short_description), description: clean(r.description), ingredients: [], weight: clean(r.weight), origin: 'Chưa cập nhật', stock: 1, reviews: 0, keywords: clean(r.name) });

  window.HXsave = async item => {
    if (!on) return set('hanoiXuaProducts', [...(get('hanoiXuaProducts') || []), item]);
    try {
      await call('/rest/v1/products', { id: item.id, name: item.name, category: item.category, price: item.price, compare_at_price: item.compareAtPrice ?? null, image: item.images[0], weight: item.weight, short_description: item.shortDescription, description: item.description }, { Prefer: 'return=minimal' });
    } catch (e) {
      throw new Error(e.status === 409 ? 'Mã sản phẩm đã tồn tại.' : [401, 403].includes(e.status) ? 'Bạn cần đăng nhập bằng tài khoản quản trị.' : 'Chưa lưu được. Kiểm tra kết nối rồi thử lại.');
    }
  };

  if (on) {
    const loading = document.createElement('p'); loading.textContent = 'Đang tải…'; loading.setAttribute('role', 'status'); loading.style.cssText = 'text-align:center;padding:48px'; document.body.prepend(loading);
    try {
      if (!auth) localStorage.removeItem('hanoiXuaSession');
      else if (auth.expires_at * 1000 < Date.now() + 60000) {
        const token = auth.refresh_token; auth = null;
        auth = await call('/auth/v1/token?grant_type=refresh_token', { refresh_token: token }); set('hanoiXuaAuth', auth);
      }
    } catch (e) { auth = null; if (e.status) clear(); }
    try { (await call('/rest/v1/products?select=*')).forEach(r => { if (!products.some(p => p.id === r.id)) products.push(toProduct(r)); }); } catch (e) { console.warn(e.message); }

    loading.remove();
    // Chặn ở pha capture để thay phần xử lý demo trong core.js.
    document.addEventListener('submit', async e => {
      const form = e.target, isAuth = form.matches('[data-auth-form]');
      if (!isAuth && !form.matches('[data-profile-form]')) return;
      e.preventDefault(); e.stopPropagation();
      const note = form.querySelector('[role=status]'), d = Object.fromEntries(new FormData(form));
      const button = e.submitter; button.disabled = true; note.textContent = 'Đang xử lý…';
      try {
        if (isAuth) {
          const signup = form.dataset.mode === 'register';
          const r = await call(signup ? '/auth/v1/signup' : '/auth/v1/token?grant_type=password', { email: d.email.trim(), password: d.password, ...(signup && { data: { name: d.name, phone: d.phone } }) });
          if (!r.access_token) { note.textContent = 'Hãy mở email để xác nhận, rồi đăng nhập.'; return; }
          auth = r; set('hanoiXuaAuth', r);
          const [row] = await call(`/rest/v1/profiles?id=eq.${r.user.id}`);
          set('hanoiXuaSession', { email: r.user.email, name: row?.name || r.user.user_metadata?.name || '', phone: row?.phone || r.user.user_metadata?.phone || '', address: row?.address || '' });
        } else {
          if (!auth) throw new Error('Phiên đã hết hạn, hãy đăng nhập lại.');
          const row = { id: auth.user.id, name: d.name.trim(), phone: d.phone, address: d.address };
          if (!row.name) throw new Error('Vui lòng nhập họ và tên.');
          await call('/rest/v1/profiles', row, { Prefer: 'resolution=merge-duplicates,return=minimal' });
          set('hanoiXuaSession', { ...get('hanoiXuaSession'), ...row, id: undefined });
        }
        await window.HXflush();
        location.reload();
      } catch (err) { note.textContent = err.message; } finally { button.disabled = false; }
    }, true);
    document.addEventListener('click', e => { if (e.target.closest('[data-logout]')) clear(); }, true);
  } else products.push(...(get('hanoiXuaProducts') || []));

  for (const src of ['js/core.js', 'js/rules.js', document.querySelector('[data-add-product]') && 'js/add-product.js'].filter(Boolean)) {
    const s = document.createElement('script'); s.src = src; s.async = false; document.body.append(s);
  }
})();
