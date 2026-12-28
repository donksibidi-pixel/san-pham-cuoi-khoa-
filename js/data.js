(() => {
  'use strict';

  // Đường dẫn gốc đến thư mục ảnh chính thức của Hà Nội Xưa.
  const imageBase = 'https://hanoixua.com.vn/wp-content/uploads/';

  // Nguồn dữ liệu sản phẩm duy nhất cho trang chủ, cửa hàng, chi tiết và giỏ hàng.
  const products = [

    {
      id: 'tra-gao-lut-la-sen', slug: 'tra-gao-lut-la-sen', name: 'Trà Gạo Lứt Lá Sen Hà Nội Xưa', category: 'tra', categoryLabel: 'Trà thảo mộc', price: 150000, compareAtPrice: 165000,
      images: [`${imageBase}2024/02/tra-gao-lut-la-sen-ha-noi-xua.png`, `${imageBase}2024/02/tra-thao-moc-ha-noi-xua.png`],
      shortDescription: 'Hương trà dịu, hậu vị thanh và một nhịp thưởng thức khoan thai.', description: 'Trà gạo lứt lá sen là thức quà nhẹ nhàng cho những buổi sáng chậm rãi. Hà Nội Xưa giữ lại tinh thần mộc mạc ấy trong một hộp trà chỉn chu, dễ trao tặng.', ingredients: ['Gạo lứt', 'Lá sen', 'Thảo mộc tự nhiên'], weight: '150g', origin: 'Việt Nam', stock: 24, rating: 4.8, reviews: 36, badge: 'Bán chạy', featured: true, keywords: 'trà gạo lứt lá sen trà sen'
    },

    {
      id: 'o-mai-man-chua-cay', slug: 'o-mai-man-chua-cay', name: 'Ô Mai Mận Chua Cay hộp 250g', category: 'omai', categoryLabel: 'Ô mai', price: 45000, compareAtPrice: 55000,
      images: [`${imageBase}2026/04/banner-O-MAI-CAC-LOAI-NEW-280x360-1.jpg`, `${imageBase}2025/12/man-moc-chau.jpg`],
      shortDescription: 'Vị mận chua cay hài hòa, gợi nhớ những gánh quà phố cũ.', description: 'Mận chọn lọc được áo vị vừa đủ đậm để vị chua, cay, mặn và ngọt gặp nhau trọn vẹn. Một món quà nhỏ mang theo nhiều ký ức.', ingredients: ['Mận', 'Đường', 'Muối', 'Ớt'], weight: '250g', origin: 'Hà Nội', stock: 18, rating: 4.9, reviews: 48, badge: 'Được yêu thích', featured: true, keywords: 'ô mai mận chua cay đặc sản hà nội'
    },

    {
      id: 'keo-doi-lac-thuong-hang', slug: 'keo-doi-lac-thuong-hang', name: 'Kẹo Dồi Lạc Thượng Hạng', category: 'banh', categoryLabel: 'Bánh mứt kẹo', price: 80000, compareAtPrice: 90000,
      images: [`${imageBase}2026/04/keo-doi-lac-ha-noi-xua-new.jpg`, `${imageBase}2024/02/keo-siu-chau-thuong-hang-ha-noi-xua.png`],
      shortDescription: 'Giòn thơm vị lạc rang trong món kẹo gợi nhớ tuổi thơ.', description: 'Kẹo dồi lạc được làm để nhâm nhi bên chén trà. Lớp kẹo giòn, nhân lạc bùi và cách đóng gói trang nhã khiến món quà này hợp với cả những dịp thân tình.', ingredients: ['Mạch nha', 'Lạc rang', 'Đường'], weight: '220g', origin: 'Việt Nam', stock: 31, rating: 4.7, reviews: 21, badge: 'Quà tặng', featured: true, keywords: 'kẹo dồi lạc kẹo bánh quà việt'
    },

    {
      id: 'mut-vo-buoi-say', slug: 'mut-vo-buoi-say', name: 'Mứt Vỏ Bưởi Sấy Truyền Thống', category: 'banh', categoryLabel: 'Bánh mứt kẹo', price: 89000, compareAtPrice: 99000,
      images: [`${imageBase}2026/02/VO-BUOI-SAY-scaled.jpg`, `${imageBase}2026/04/banner-BANH-MUT-KEO-NEW-280x360-1.jpg`],
      shortDescription: 'Mứt dẻo thơm, cân bằng giữa vị the nhẹ và ngọt thanh.', description: 'Vỏ bưởi được sơ chế kỹ, giữ lại hương thơm tự nhiên rồi sấy đến độ dẻo vừa phải. Một lựa chọn tinh tế cho khay trà và hộp quà.', ingredients: ['Vỏ bưởi', 'Đường'], weight: '250g', origin: 'Việt Nam', stock: 12, rating: 4.6, reviews: 19, badge: 'Mới', featured: true, keywords: 'mứt vỏ bưởi sấy bánh mứt'
    },

    {
      id: 'bap-rang-cay-toi-ot', slug: 'bap-rang-cay-toi-ot', name: 'Bắp Rang Cay Tỏi Ớt hộp 180g', category: 'ngo', categoryLabel: 'Ngô nếp tươi', price: 35000,
      images: [`${imageBase}2026/04/bap-rang-cay-toi-ot.jpg`, `${imageBase}2026/04/BAP-NEP-MO-HANH-150G.jpg`],
      shortDescription: 'Giòn vui miệng, thơm tỏi và cay nhẹ.', description: 'Hạt bắp được rang giòn, áo vị tỏi ớt vừa miệng. Dùng trong những buổi gặp gỡ hoặc thêm vào một hộp quà nhiều màu sắc.', ingredients: ['Bắp', 'Tỏi', 'Ớt', 'Dầu thực vật'], weight: '180g', origin: 'Việt Nam', stock: 40, rating: 4.5, reviews: 14, badge: 'Ăn vặt', featured: false, keywords: 'bắp rang ngô ăn vặt tỏi ớt'
    },

    {
      id: 'tra-thao-moc', slug: 'tra-thao-moc', name: 'Trà Thảo Mộc Hà Nội Xưa', category: 'tra', categoryLabel: 'Trà thảo mộc', price: 75000,
      images: [`${imageBase}2024/02/tra-thao-moc-ha-noi-xua.png`], shortDescription: 'Một tách trà thảo mộc dịu dàng cho ngày bận rộn.', description: 'Hỗn hợp thảo mộc được phối vị thanh, phù hợp để thưởng thức nóng hoặc làm quà.', ingredients: ['Thảo mộc tự nhiên'], weight: '120g', origin: 'Việt Nam', stock: 20, rating: 4.7, reviews: 12, badge: 'Thanh vị', featured: false, keywords: 'trà thảo mộc trà việt'
    },

    {
      id: 'dao-say-deo-cay', slug: 'dao-say-deo-cay', name: 'Đào Sấy Dẻo Cay', category: 'omai', categoryLabel: 'Ô mai', price: 59000,
      images: [`${imageBase}2025/12/Dao-say-deo-cay.jpg`], shortDescription: 'Miếng đào dẻo mềm với vị cay ấm.', description: 'Đào sấy giữ được độ mềm tự nhiên, thêm chút cay để tạo nên một thức quà cân bằng và dễ ăn.', ingredients: ['Đào', 'Đường', 'Ớt'], weight: '200g', origin: 'Việt Nam', stock: 16, rating: 4.6, reviews: 16, badge: 'Bán chạy', featured: false, keywords: 'đào sấy ô mai'
    },

    {
      id: 'nuoc-sot-me', slug: 'nuoc-sot-me', name: 'Nước Sốt Me Vị Chua Ngọt', category: 'nuoc', categoryLabel: 'Nước sốt', price: 49000,
      images: [`${imageBase}2022/09/SOT-ME-VI-CHUA-NGOT1.jpg`], shortDescription: 'Vị me chua ngọt, dùng tiện trong bữa cơm gia đình.', description: 'Nước sốt me có vị chua ngọt rõ ràng, phù hợp dùng cùng món chiên, nướng hoặc làm nước chấm.', ingredients: ['Me', 'Đường', 'Gia vị'], weight: '300ml', origin: 'Việt Nam', stock: 14, rating: 4.5, reviews: 9, badge: 'Bếp nhà', featured: false, keywords: 'nước sốt me nước chấm gia vị'
    }
  ];

  // Công khai catalog ở dạng không thể thay đổi để core.js dùng chung trên mọi trang.
  window.HanoiXua = Object.freeze({ products, categories: [

    { id: 'all', label: 'Tất cả' }, { id: 'omai', label: 'Ô mai' }, { id: 'tra', label: 'Trà' }, { id: 'banh', label: 'Bánh mứt kẹo' }, { id: 'ngo', label: 'Ngô nếp tươi' }, { id: 'nuoc', label: 'Nước sốt' }
  ] });
})();

