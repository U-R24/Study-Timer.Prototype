# UJIANN — Dokumentasi Prototype Produk: Study Timer

## 1. Ringkasan Produk
| Komponen | Keterangan |
| :--- | :--- |
| **Nama Produk** | Study Timer |
| **Jenis** | Aplikasi Mobile (Web Mobile-First Prototype) |
| **Target Pengguna** | Pelajar dan mahasiswa |
| **Metode** | Pomodoro Timer |
| **Durasi Awal** | 25 menit belajar, 5 menit istirahat |
| **Warna Utama** | Ungu pastel (`#6D5BD0` / `#EDE9FE`) |
| **Tujuan** | Membantu mengatur waktu dan meningkatkan konsentrasi belajar |

---

## 2. Konsep Fitur Utama yang Diimplementasikan
1. **Focus Timer**: Menghitung mundur waktu belajar secara presisi dengan cincin progres melingkar (*circular progress ring*), tombol **Start / Pause**, **Reset**, dan **Skip**.
2. **Break Timer**: Mode istirahat dengan pergantian otomatis (*auto-switch*) setelah sesi belajar selesai.
3. **Custom Duration**: Pengaturan durasi belajar (1–120 menit) dan istirahat (1–60 menit) melalui halaman **Settings**, lengkap dengan pilihan cepat (*preset*).
4. **Notifications & Sound**: Notifikasi dalam aplikasi (*toast banner*), *Browser Notification API*, serta 4 pilihan suara timer berbasis Web Audio API (`Classic`, `Soft Chime`, `Digital Bell`, `Silent`).
5. **Study Statistics (`Your Progress`)**: Mencatat riwayat sesi ke `localStorage`, menampilkan **Focus Streak**, **Total Study Time**, **Completed Sessions**, dan grafik batang **Study Activity** (Senin–Minggu) dengan filter `This Week`, `This Month`, dan `All Time`.
6. **Achievement**: 6 *badge* pencapaian untuk menjaga konsistensi belajar yang terbuka otomatis saat target tercapai.
7. **Theme Switcher**: 5 pilihan warna pastel (Ungu, Biru, Mint, Pink, Peach).

---

## 3. Struktur File
- `index.html` — Struktur layar Splash, Timer, Settings, Stats, Achievement, dan modal interaktif.
- `styles.css` — Desain antarmuka mobile ungu pastel yang responsif.
- `app.js` — Logika timer presisi, pergantian otomatis Study/Break, Web Audio API, statistik, dan pencapaian.
- `UJIANN.md` — Dokumentasi produk untuk keperluan presentasi ujian.

---

## 4. Cara Menjalankan untuk Presentasi Ujian
1. Buka file `index.html` langsung di browser (Chrome/Edge/Firefox) atau jalankan server lokal:
   ```powershell
   npx serve .
   ```
2. Klik **Mulai Belajar** pada layar Splash untuk masuk ke halaman utama **Timer**.
3. Gunakan halaman **Stats → Muat Data Contoh** jika ingin langsung mendemonstrasikan tampilan grafik dan *badge* pencapaian saat ujian.
