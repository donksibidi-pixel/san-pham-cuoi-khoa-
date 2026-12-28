# Hà Nội Xưa
Website tĩnh. Chạy thử: `python3 -m http.server`.
Tài khoản, giỏ hàng, sản phẩm mới chỉ lưu bằng localStorage (demo).
Deploy: GitHub Settings > Pages > Deploy from a branch > thư mục /(root).

## Bật máy chủ (Supabase)
1. Tạo project, mở SQL Editor, chạy `supabase/schema.sql`.
2. Dán Project URL và Publishable key vào `js/config.js`.
3. Authentication > URL Configuration: đặt Site URL là địa chỉ website.
4. Đăng ký trên web, rồi chạy lệnh cấp admin ở cuối schema.sql.
