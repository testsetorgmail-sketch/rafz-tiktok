# Snap Rafz — TikTok Downloader UI

Website statis responsif dengan tema glossy blue & black.

## Isi ZIP
- `index.html` — struktur halaman, SEO dasar, fitur, FAQ.
- `style.css` — desain glossy, glassmorphism, animasi hover, layout responsif.
- `app.js` — validasi URL TikTok, tombol paste, status proses, menu mobile.

## Menjalankan
Buka `index.html` di browser, atau unggah seluruh isi folder ke GitHub Pages / Cloudflare Pages.
Untuk Cloudflare Pages, gunakan:
- Build command: kosongkan
- Build output directory: `/` (folder root repository)
- Framework preset: None

## Penting: backend downloader
Paket ini adalah frontend lengkap; fungsi pengambilan video belum aktif secara nyata. Untuk unduhan MP4/MP3, diperlukan backend/API downloader yang legal dan dapat diandalkan. Jangan menaruh API secret di `app.js` atau file frontend karena dapat dilihat publik.

Integrasikan endpoint backend milik Anda di event `downloadBtn` dalam `app.js`. Endpoint sebaiknya:
1. Memvalidasi domain TikTok dan hanya menerima konten publik yang diizinkan.
2. Menggunakan provider/API yang memiliki dasar izin dan mematuhi ketentuan platform serta hak cipta.
3. Mengembalikan JSON, misalnya `{ "videoUrl": "...", "audioUrl": "...", "title": "..." }`.
4. Menerapkan rate limit, batas ukuran, timeout, dan validasi URL untuk mencegah SSRF.
5. Tidak meminta login, cookie, password, atau kode verifikasi pengguna.

Contoh kontrak respons (bukan endpoint aktif):
```json
{
  "title": "Video title",
  "videoUrl": "https://cdn.example/video.mp4",
  "audioUrl": "https://cdn.example/audio.mp3"
}
```

Gunakan hanya untuk video yang Anda miliki atau yang pemiliknya memberi izin. Snap Rafz adalah proyek independen dan tidak berafiliasi dengan TikTok/ByteDance.
