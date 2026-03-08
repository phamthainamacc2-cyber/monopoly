# 🎲 Cờ Tỷ Phú Online

Game Cờ Tỷ Phú hoàn chỉnh chạy trên web, hỗ trợ PWA.

## 🚀 Upload lên GitHub & Bật GitHub Pages

### Bước 1: Tạo repository trên GitHub
1. Truy cập https://github.com/new
2. Đặt tên repo (ví dụ: `co-ty-phu`)
3. Chọn **Public**
4. Nhấn **Create repository**

### Bước 2: Upload code
```bash
# Trong thư mục project
git init
git add .
git commit -m "Initial commit - Cờ Tỷ Phú Online"
git branch -M main
git remote add origin https://github.com/TÊN_BẠN/co-ty-phu.git
git push -u origin main
```

### Bước 3: Bật GitHub Pages
1. Vào **Settings** → **Pages**
2. Source: **Deploy from a branch**
3. Branch: **main** / **(root)**
4. Nhấn **Save**
5. Chờ vài phút → link sẽ hiện: `https://TÊN_BẠN.github.io/co-ty-phu`

---

## 📱 Cài thành App trên điện thoại

### Android (Chrome):
1. Mở link game trong Chrome
2. Nhấn menu **⋮** (3 chấm) góc trên phải
3. Chọn **"Thêm vào màn hình chính"**
4. Nhấn **Thêm**
5. Mở app từ màn hình chính → chạy fullscreen!

### iOS (Safari):
1. Mở link trong Safari
2. Nhấn nút **Chia sẻ** (hình vuông có mũi tên)
3. Chọn **"Thêm vào Màn hình chính"**
4. Nhấn **Thêm**

---

## 🎮 Cách chơi
- **CHƠI NGAY**: Tạo game mới, thêm 2-4 người
- **Robot**: Easy/Medium/Hard AI
- **Chế độ NHANH**: Nhiều tiền, kết thúc nhanh
- **Chế độ DÀI**: Chiến lược, lâu hơn

## 📁 Cấu trúc thư mục
```
/
├── index.html          # Trang chính
├── manifest.json       # PWA config
├── service-worker.js   # Offline support
├── css/
│   └── style.css       # Toàn bộ CSS
├── js/
│   ├── board.js        # Dữ liệu & render bàn cờ
│   ├── ai.js           # Logic AI Robot
│   ├── game.js         # Logic game chính
│   └── ui.js           # UI helpers
└── assets/
    └── icons/          # PWA icons
        ├── icon-192.png
        └── icon-512.png
```
