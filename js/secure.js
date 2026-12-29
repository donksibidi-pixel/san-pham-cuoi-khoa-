// Mã hóa AES-GCM cho dữ liệu cá nhân trong localStorage.
// Khóa không xuất ra được, nằm trong IndexedDB. Không chống được mã độc chạy ngay trên trang.
window.HXready = (async () => {
  const NAMES = ['hanoiXuaSession', 'hanoiXuaAccounts', 'hanoiXuaOrders', 'hanoiXuaAuth'];
  const proto = Storage.prototype, { getItem, setItem, removeItem } = proto;
  const cache = new Map(), version = new Map();
  let queue = Promise.resolve();
  window.HXflush = () => queue;
  try {
    const wait = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
    const open = indexedDB.open('hanoiXuaKeys'); open.onupgradeneeded = () => open.result.createObjectStore('k');
    const db = await wait(open), store = () => db.transaction('k', 'readwrite').objectStore('k');
    let key = await wait(store().get('main'));
    if (!key) {
      const fresh = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
      try { await wait(store().add(fresh, 'main')); } catch {} // tab khác có thể đã tạo trước
      key = await wait(store().get('main'));
    }
    const to64 = b => btoa(Array.from(new Uint8Array(b), c => String.fromCharCode(c)).join(''));
    const from64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
    const save = (name, value) => {
      const v = (version.get(name) || 0) + 1; version.set(name, v);
      queue = queue.then(async () => {
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(value));
        if (version.get(name) === v) setItem.call(localStorage, name, `enc:${to64(iv)}:${to64(data)}`);
      }).catch(console.error);
    };
    const load = async name => {
      const raw = getItem.call(localStorage, name);
      if (raw === null) return cache.delete(name);
      if (!raw.startsWith('enc:')) { cache.set(name, raw); return save(name, raw); } // dữ liệu cũ chưa mã hóa
      try {
        const [, iv, data] = raw.split(':');
        cache.set(name, new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: from64(iv) }, key, from64(data))));
      } catch { cache.delete(name); }
    };
    await Promise.all(NAMES.map(load));
    const mine = (s, name) => s === localStorage && NAMES.includes(name);
    proto.getItem = function (n) { return mine(this, n) ? cache.get(n) ?? null : getItem.call(this, n); };
    proto.setItem = function (n, v) { if (!mine(this, n)) return setItem.call(this, n, v); cache.set(n, String(v)); save(n, String(v)); };
    proto.removeItem = function (n) { if (mine(this, n)) { cache.delete(n); version.set(n, (version.get(n) || 0) + 1); } removeItem.call(this, n); };
    window.addEventListener('storage', e => { if (NAMES.includes(e.key)) load(e.key); });
    await queue;
  } catch (e) { console.warn('Không mã hóa được trên trình duyệt này:', e); }
})();
