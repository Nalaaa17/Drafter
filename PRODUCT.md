# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion, Supabase Realtime, Vercel

## Users

- **Draft Operator**: Menginput ban, pick, skor, nama tim, dan timer saat match berlangsung (laptop, tablet, atau HP).
- **Broadcast Producer / Streamer**: Mengelola scene OBS Studio dan kualitas tayangan live di PC streaming (studio/desk streaming redup di samping OBS Studio).
- **Penonton Live Stream**: Menonton fase draft pick di YouTube/TikTok/Twitch (HP, desktop, TV).

## Product Purpose

**Drafter** (`drafter`) adalah aplikasi web real-time untuk menampilkan grafis *ban & pick* turnamen game MOBA (dimulai dari Mobile Legends: Bang Bang / MLBB dan dirancang modular untuk Honor of Kings / HoK, Wild Rift, dan Dota 2) langsung ke siaran live streaming melalui **OBS Studio Browser Source**.

Keberhasilan diukur dari latensi sinkronisasi `< 300 ms`, waktu eksekusi operator `< 3 detik`, stabilitas timer `≤ 0,5 detik` tanpa request database per detik, dan efisiensi resource OBS dengan aset `.webp`.

## Positioning

Memisahkan **Panel Operator** (`/control/[room]`) dan **Layar Siaran/Overlay** (`/overlay/[room]`) agar penonton tidak pernah melihat interaksi klik operator, dengan sinkronisasi milidetik via **Supabase Realtime** serta opsi **Mode Offline / 1 PC** (`BroadcastChannel`) tanpa internet atau database. Arsitektur multi-game berbasis metadata JSON memungkinkan penambahan game baru tanpa mengubah logika inti.

## Operating Context

- Digunakan di studio/desk streaming redup di samping OBS Studio (membutuhkan kontras jelas dan keterbacaan cepat tanpa silau), serta di lokasi turnamen via laptop/tablet/HP.
- Integrasi OBS Studio: Browser Source `1920×1080` berlatar belakang transparan (`background-color: transparent`), Custom CSS dikosongkan, dan kontrol audio SFX via OBS Audio Mixer.
- Halaman awal (`/`) berfungsi sebagai **Landing Page Produk** yang menjelaskan fitur utama Drafter sebelum pengguna masuk atau membuat room draft.

## Capabilities and Constraints

- **Halaman Lobby / Room Manager (`/`)**: Penjelasan fitur produk, buat/masuk `room_code`, pilih game (`mlbb`), pilih mode draft (`tournament` / `ranked`), serta salin tautan Control (`/control/[room]`) dan Overlay (`/overlay/[room]`).
- **Panel Operator (`/control/[room]`)**: Pencarian & filter role hero, kontrol fase giliran (`current_phase`), Undo, Swap, Reset Draft, kontrol tim & skor, dan kontrol timer berbasis `timer_end_at`.
- **Halaman Overlay (`/overlay/[room]`)**: Kanvas presisi `1920×1080` transparan, animasi Framer Motion, efek ban grayscale + silang merah, highlight slot aktif, countdown lokal, dan SFX (`lock.mp3`, `ban.mp3`, `timer_warning.mp3`).
- **Batasan**: Database tidak boleh di-poll atau ditulis setiap detik untuk timer; gunakan satu timestamp target `timer_end_at`.

## Brand Commitments

- Nama aplikasi: **Drafter** (`drafter`).
- Logo resmi: `public/logo.jpg` (juga digunakan sebagai favicon di `src/app/layout.tsx`).
- Bahasa antarmuka & produk: Bahasa Indonesia yang ringkas, jelas, dan teknis-profesional untuk ekosistem turnamen/streaming MOBA.

## Evidence on Hand

- Spesifikasi lengkap produk tersedia di `PRD.md`.
- Belum ada aset gambar hero `.webp`, ikon role `.svg`, atau file audio `.mp3` di repositori saat ini (perlu disiapkan atau menggunakan placeholder/SVG yang sesuai untuk tampilan awal).

## Product Principles

1. **Siap Siaran & Ringan**: Overlay 1920×1080 transparan dengan performa CPU/RAM rendah di OBS Studio.
2. **Cepat & Minim Kesalahan**: Operator dapat mencari, mengunci, Undo, dan Swap hero dalam hitungan detik.
3. **Sinkronisasi Andal**: Pembaruan instan via Supabase Realtime dengan fallback Mode Offline (`BroadcastChannel`).
4. **Modular Multi-Game**: Game baru ditambahkan lewat metadata JSON dan aset tanpa mengubah logika inti.
