# Berkisah Customer Softfile (GitHub Pages Static)

Folder ini berisi **khusus halaman customer** (statis HTML/JS/CSS — 0% beban ke Vercel) untuk:
- `view.html` — halaman scan QR tamu (foto, original, GIF, Live Photo, QR Card)
- `event.html` — halaman galeri event per klien
- `display.html` — halaman Berkisah Display showcase
- `events.html` — indeks event & sesi

> Halaman admin (`admin.html`, `orders.html`, `invoice.html`) tetap berada di Vercel agar terpisah dari traffic customer.

## Cara Deploy ke GitHub Pages

1. Buat repository GitHub baru (misalnya `berkisah-softfile`, Public).
2. Upload/push **isi folder `github-pages/`** ini ke root branch `main` repository tersebut.
3. Buka **Settings → Pages** di GitHub repo tersebut, pilih **Deploy from a branch** → `main` / `/ (root)` → **Save**.
4. Tunggu ~1 menit sampai muncul URL GitHub Pages Anda (contoh: `https://username.github.io/berkisah-softfile`).
5. Masukkan URL tersebut ke:
   - **Aplikasi Desktop Photobooth** → Pengaturan → **Customer Softfile URL (GitHub Pages)** → **Simpan URL**
   - **Aplikasi Android** → Ikon Gear (Pengaturan) → **Customer Softfile URL (GitHub Pages)** → **Simpan**

Setelah disimpan, **Backend URL (Admin)** tetap memakai `https://berkisah-five.vercel.app`, sementara semua QR Code & link share untuk customer otomatis mengarah ke `https://berkisah.my.id` (dengan auto-boost **Live Softfile Server** saat booth buka).
