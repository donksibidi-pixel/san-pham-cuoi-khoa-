(() => {
  const form = document.querySelector('[data-add-product]'), note = form.querySelector('[role=status]'), img = form.querySelector('img');
  const { products, categories } = window.HanoiXua;
  form.category.innerHTML = categories.filter(c => c.id !== 'all').map(c => `<option value="${c.id}">${c.label}</option>`).join('');
  form.image.addEventListener('input', () => { img.hidden = !form.image.value; img.src = form.image.value; });
  img.addEventListener('error', () => img.hidden = true);
  form.addEventListener('reset', () => { img.hidden = true; note.textContent = ''; });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const d = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.replace(/[<>"]/g, '').trim()]));
    const fail = m => note.textContent = m;
    const price = Number(d.price), old = Number(d.compareAtPrice);
    if (!d.name) return fail('Vui lòng nhập tên sản phẩm.');
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(d.id)) return fail('Mã chỉ gồm chữ thường, số và dấu gạch ngang.');
    if (products.some(p => p.id === d.id || p.slug === d.id)) return fail('Mã sản phẩm đã tồn tại.');
    if (!Number.isInteger(price) || price <= 0 || (old && old < price)) return fail('Giá bán phải là số nguyên dương, giá gốc không thấp hơn giá bán.');
    let url; try { url = new URL(d.image); } catch { return fail('URL ảnh không hợp lệ.'); }
    if (url.protocol !== 'https:') return fail('URL ảnh phải bắt đầu bằng https://');
    const c = categories.find(c => c.id === d.category);
    const item = { id: d.id, slug: d.id, name: d.name, category: c.id, categoryLabel: c.label, price, compareAtPrice: old || undefined, images: [url.href], shortDescription: d.shortDescription, description: d.description || d.shortDescription, ingredients: [], weight: d.weight, origin: 'Chưa cập nhật', stock: 1, reviews: 0, keywords: d.name };
    try { const list = JSON.parse(localStorage.getItem('hanoiXuaProducts')) || []; localStorage.setItem('hanoiXuaProducts', JSON.stringify([...list, item])); }
    catch { return fail('Không lưu được trên trình duyệt này.'); }
    products.push(item); form.reset(); note.textContent = 'Đã lưu. Sản phẩm đã có trong Cửa hàng.';
  });
})();
