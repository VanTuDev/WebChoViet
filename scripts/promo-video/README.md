# Video giới thiệu vngoweb (nguồn dựng)

Video 1920×1080, 65 giây, nhạc nền nhẹ, không thuyết minh. Bản đã xuất nằm ở
`public/videos/vngoweb-intro.mp4` và được nhúng trên trang chủ qua
`src/pages/landing/_components/IntroVideo.tsx`.

Thư mục này **không** nằm trong bundle Vite, chỉ để dựng lại video khi cần sửa.

## Cấu trúc

| File | Vai trò |
| --- | --- |
| `index.html` | Toàn bộ 9 cảnh (HTML/CSS + Web Animations). Mở trực tiếp bằng trình duyệt để **xem thử có nhạc** (phím Space: phát/dừng, kéo thanh tua). |
| `music.py` | Tự tổng hợp nhạc nền bằng numpy (hộp nhạc + ukulele + bass, 96 BPM) → `assets/music.wav`. Không dùng sample nên không vướng bản quyền. |
| `render.mjs` | Tua từng khung hình qua `window.seek(t)`, chụp bằng Edge/Chrome headless (CDP), ghép MP4 bằng ffmpeg. |
| `cdp.mjs` | Helper DevTools Protocol tối giản (không cần puppeteer). |
| `build-icons.mjs` | Sinh `assets/icons.js` từ `lucide-react` trong node_modules. |
| `assets/` | Ảnh chụp mẫu website, logo cắt từng chữ, mã QR, nhạc. |

## Mốc cảnh (giây) — khớp nhịp nhạc (1 ô nhịp = 2,5 s)

| Giây | Cảnh |
| --- | --- |
| 0 – 5 | Logo rơi nảy + chữ VNGOWEB bật từng chữ |
| 5 – 15 | Dán link Google Maps → website trên laptop & điện thoại |
| 15 – 22,5 | Kho hơn 50 mẫu, 6 ngành |
| 22,5 – 30 | Trình chỉnh sửa: đổi màu, sửa tiêu đề, đổi ảnh |
| 30 – 35 | Website đa ngôn ngữ (VI / EN / 中文 / 한국어) |
| 35 – 40 | Mã QR động, đổi giá cập nhật tức thì |
| 40 – 47,5 | Lịch đặt phòng + thông báo đơn mới |
| 47,5 – 55 | Xuất bản 1 chạm, tên miền riêng |
| 55 – 65 | Kết: logo + lời kêu gọi, mờ về trắng (lặp mượt) |

Đổi mốc cảnh thì nhớ sửa cả `CHAPTERS` trong `IntroVideo.tsx` và `SCENES` trong `music.py`.

## Dựng lại

Cần Node ≥ 22, Python 3 có `numpy`, Edge hoặc Chrome, và ffmpeg
(`pip install imageio-ffmpeg` là đủ, script tự tìm).

```bash
cd scripts/promo-video
python music.py                                   # tạo assets/music.wav (không commit — sinh lại ~3 giây)
node render.mjs stills ./_stills 7 12.5 26 50    # chụp thử vài khung để soát bố cục
node render.mjs video ./_master.mp4               # bản gốc chất lượng cao (~3–5 phút)

# nén bản cho web + ảnh poster
FF=$(python -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())")
$FF -y -i _master.mp4 -c:v libx264 -preset slow -crf 26 -profile:v high -level 4.1 -g 60 \
    -c:a aac -b:a 128k -movflags +faststart ../../public/videos/vngoweb-intro.mp4   # ~10 MB
```

Poster (`public/videos/vngoweb-intro-poster*.webp`) là khung hình tại giây 12,8,
xuất bằng `render.mjs stills` rồi chuyển sang WebP 1280 px và 640 px.
