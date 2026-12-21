# FrontEnd.md — Panduan Desain & UI/UX Drafter

Dokumen ini mengatur arah visual, tata letak, tipografi, warna, dan standar kualitas antarmuka untuk seluruh halaman **Drafter** (`/` Lobby, `/control/[room]`, dan `/overlay/[room]`).

---

## 1. Identitas Visual & Prinsip Inti

**Drafter** adalah alat produksi siaran langsung (*live broadcast tool*) untuk turnamen MOBA di OBS Studio. Antarmukanya harus terasa seperti **meja kontrol siaran profesional** — tegas, cepat dipindai, bebas dekorasi palsu, dan langsung bisa dipakai.

- **Tema**: Dark studio (`#0a0d12`) agar nyaman dibuka di samping OBS Studio tanpa menyilaukan mata.
- **Palet Terbatas (2 Warna Inti + 1 Aksen)**:
  - **Ground & Surface**: `#0a0d12` (latar utama), `#11161f` (permukaan panel), `#18202c` (elemen interaktif).
  - **Teks**: `#f3f6fb` (utama), `#a2b1c6` (sekunder, kontras ≥ 4.5:1).
  - **Aksen Utama**: `#2563eb` (Blue Team & tombol aksi utama).
  - **Warna Status Draft**: `#e11d48` (khusus status Ban & Red Team), `#f59e0b` (khusus fase giliran aktif & timer).
- **Tipografi**:
  - **Display (`Barlow Condensed`)**: Judul utama, nama tim, label fase.
  - **Body (`Manrope`)**: Penjelasan, label form, navigasi.
  - **Data (`JetBrains Mono`, `tabular-nums`)**: Khusus `room_code`, `1920×1080`, timer, dan path URL (`/control/[room]`, `/overlay/[room]`).

---

## 2. Aturan Anti-Slop (Wajib Dipatuhi)

1. **Tanpa Dekorasi AI**:
   - Dilarang memakai *radial gradient orb* / *glow* di latar belakang hero.
   - Dilarang memakai *eyebrow badge* di atas `<h1>` atau titik status berkedip (*pulsing dot*) yang hanya hiasan.
   - Dilarang memakai karakter em dash (`—`) di teks antarmuka; gunakan koma, titik, atau titik dua.
2. **Tanpa Kotak Bertumpuk (*Nested Boxes*)**:
   - Maksimal 1 lapisan kontainer per kelompok. Gunakan ruang kosong (*whitespace*) dan garis pemisah tipis (`1px solid rgba(255,255,255,0.08)`), bukan kotak di dalam kotak.
3. **Tanpa Layout Template Berulang**:
   - Halaman depan (`/`) tidak boleh memakai pola klise *centered H1 -> 2 CTA -> kotak demo -> 3 langkah -> footer*.
   - Halaman depan langsung menampilkan **fungsi utama di layar pertama**: kiri untuk penjelasan + **Form Buat Room**, kanan untuk **Simulasi Overlay OBS**.
4. **Fungsional & Responsif**:
   - Setiap tombol dan input minimal memiliki tinggi sentuh `44px` (`min-h-[44px]`).
   - Tidak ada *horizontal overflow* di layar `360px`–`1440px+`.
   - Tidak ada elemen *glassmorphism* berlebihan (maksimal pada header sticky jika diperlukan).

---

## 3. Struktur Halaman Depan (`/`)

### A. Header (Tunggal & Ringkas)
- Kiri: Logo resmi `public/logo.jpg` + nama **Drafter**.
- Kanan: Navigasi singkat (`Cara Kerja`, `Setup OBS`) + tombol langsung `Buat Room` (scroll/fokus ke input `room_code`).

### B. Layar Pertama: Split Workspace (12 Kolom Desktop, 1 Kolom Mobile)
- **Kolom Kiri (5 kolom)**:
  - `<h1>` singkat & tegas: **"Overlay Draft Pick Siap Siaran untuk OBS Studio."**
  - 1 paragraf ringkas: menjelaskan pemisahan `/control/[room]` (operator) dan `/overlay/[room]` (1920×1080 transparan OBS).
  - **Form Buat / Masuk Room** langsung di sini (kode room + tombol Acak, pilihan Game & Mode Draft, jalur sinkronisasi `1 PC` / `Realtime`, tombol **Buka Panel Operator** dan **Salin URL Overlay OBS**).
- **Kolom Kanan (7 kolom)**:
  - **Simulasi Interaktif Control → Overlay OBS**: menampilkan pratinjau papan skor, slot Ban, dan slot Pick di atas, serta daftar hero + filter role (`Semua`, `Jungle`, `EXP`, `Mid`, `Gold`, `Roam`) di bawah. Klik hero langsung mengisi giliran aktif; tersedia **Undo** dan **Reset**.

### C. Bagian Penjelasan & Panduan OBS (2 Kolom Asimetris, Tanpa Kartu Berkotak)
- **Kiri (Pemisahan Dua Layar)**: Penjelasan ringkas perbedaan tugas `/control/[room]` dan `/overlay/[room]`, serta mode `Realtime` vs `1 PC Offline`.
- **Kanan (Parameter Wajib OBS Studio)**: Daftar bersih 4 poin teknis (`Browser Source`, `1920×1080`, `Custom CSS: Kosong`, `Control audio via OBS`).

### D. Footer
- Minimal: Logo + **Drafter** di kiri, keterangan singkat sistem di kanan.

---

## 4. Aturan Gerak (*Motion*)
- Gunakan animasi hanya untuk umpan balik aksi: masuknya hero ke slot Pick/Ban (`180ms–220ms`, `cubic-bezier(0.16, 1, 0.3, 1)`) dan perpindahan pill filter role (`layoutId`).
- Bungkus root dengan `<MotionConfig reducedMotion="user">` untuk menghormati preferensi aksesibilitas perangkat.
