// Sản phẩm thêm mới: chỉ lưu trên trình duyệt này (bản demo, chưa có API/máy chủ).
(() => { try { const list = JSON.parse(localStorage.getItem('hanoiXuaProducts')) || []; window.HanoiXua.products.push(...list); } catch {} })();
