# Product Requirements Document (PRD)
## MOBA Draft Pick Overlay & Control System

| Metadata | Detail |
| :--- | :--- |
| **Nama Proyek** | Drafter (`drafter`) |
| **Versi Dokumen** | 1.0 |
| **Status** | Draft — Siap untuk Implementasi |
| **Target Platform** | Web (Next.js App Router) + OBS Studio Browser Source |
| **Stack Utama** | Next.js, TypeScript, Tailwind CSS, Framer Motion, Supabase Realtime, Vercel |

---

## 1. Ringkasan Eksekutif

**Drafter** adalah aplikasi web real-time untuk menampilkan grafis *ban & pick* turnamen game MOBA (dimulai dari **Mobile Legends: Bang Bang / MLBB** dan dirancang modular untuk **Honor of Kings / HoK**, Wild Rift, atau Dota 2) langsung ke siaran live streaming melalui **OBS Studio Browser Source**.

Sistem ini memisahkan **Panel Operator** (`/control/[room]`) dan **Layar Siaran/Overlay** (`/overlay/[room]`) agar penonton tidak pernah melihat interaksi klik operator. Setiap aksi operator disinkronkan dalam hitungan milidetik menggunakan **Supabase Realtime** (untuk skenario multi-perangkat / produksi tim jarak jauh) dengan opsi **Mode Offline / 1 PC** menggunakan `BroadcastChannel` bawaan browser agar tetap dapat berjalan tanpa koneksi internet atau database.

---

## 2. Tujuan Produk & Metrik Keberhasilan

### 2.1 Tujuan Utama
1. **Produksi Siaran Profesional & Ringan**: Menghadirkan overlay draft pick 1920×1080 transparan dengan animasi halus dan performa CPU/RAM rendah di OBS Studio.
2. **Operasional Cepat & Minim Kesalahan**: Memudahkan operator mencari hero, melakukan ban/pick sesuai urutan giliran resmi, serta memperbaiki kesalahan secara instan (*Undo* & *Swap*).
3. **Sinkronisasi Real-Time Andal**: Menjamin latensi pembaruan minimal antara perangkat operator (HP/laptop) dan komputer siaran (OBS), termasuk sinkronisasi timer tanpa membebani kuota database.
4. **Arsitektur Multi-Game**: Memungkinkan penambahan game MOBA baru cukup dengan menambah file metadata JSON, urutan draft, dan aset gambar tanpa mengubah logika inti.

### 2.2 Metrik Keberhasilan (KPI)
- **Latensi Sinkronisasi**: Perubahan state dari `/control/[room]` muncul di `/overlay/[room]` dalam `< 300 ms` (kondisi jaringan normal).
- **Waktu Eksekusi Operator**: Operator dapat mencari dan mengunci hero dalam `< 3 detik`.
- **Stabilitas Timer**: Selisih tampilan waktu antara layar operator dan layar OBS `≤ 0,5 detik` tanpa mengirim request ke database setiap detik.
- **Efisiensi Resource OBS**: Penggunaan aset gambar `.webp` terkompresi sehingga rendering 20+ potret hero tidak menyebabkan frame drop di OBS.

---

## 3. Target Pengguna & Persona

| Persona | Peran | Kebutuhan Utama | Perangkat |
| :--- | :--- | :--- | :--- |
| **Draft Operator** | Menginput ban, pick, skor, nama tim, dan timer saat match berlangsung | Pencarian cepat, filter role, tombol *Undo/Swap*, antarmuka responsif | Laptop / Tablet / HP |
| **Broadcast Producer / Streamer** | Mengelola scene OBS Studio dan kualitas tayangan live | URL overlay siap tempel (1920×1080 transparan), animasi rapi, audio SFX bisa diatur dari OBS Mixer | PC Streaming (OBS Studio) |
| **Penonton Live Stream** | Menonton fase draft pick di YouTube/TikTok/Twitch | Informasi giliran aktif, timer, nama tim, skor, dan hero pick/ban yang jelas dan menarik | HP / Desktop / TV |

---

## 4. Ruang Lingkup (Scope)

### 4.1 MVP (Fase 1 — Wajib Rilis)
- **Halaman Lobby / Room Manager (`/`)**: Membuat/masuk `room_code`, memilih game (`mlbb`), memilih mode draft (`tournament` / `ranked`), dan menyalin tautan Control & Overlay dengan 1 klik.
- **Panel Operator (`/control/[room]`)**:
  - Pencarian hero real-time & filter role (`gold`, `mid`, `roam`, `jungle`, `exp`).
  - Indikator giliran aktif berdasarkan `draftOrder.ts`.
  - Klik hero otomatis mengisi slot aktif dan memajukan `current_phase`.
  - Pencegahan hero duplikat (hero yang sudah di-ban/pick tidak bisa dipilih ulang).
  - Fitur **Undo**, **Swap** (tukar posisi hero antar slot pick dalam satu tim), dan **Reset Draft** (reset ban/pick/phase/timer tanpa menghapus nama tim & skor).
  - Kontrol tim: edit nama Tim Biru & Tim Merah, tombol `+`/`-` skor.
  - Kontrol timer: Start, Pause, Reset berbasis `timer_end_at`.
- **Halaman Overlay (`/overlay/[room]`)**:
  - Kanvas presisi `1920×1080` (16:9) dengan background transparan.
  - Animasi masuk/keluar hero & efek ban (grayscale + ikon silang merah) menggunakan Framer Motion.
  - Highlight visual pada slot yang sedang aktif.
  - Hitung mundur timer lokal tersinkronisasi.
  - Efek suara opsional (`lock.mp3`, `ban.mp3`, `timer_warning.mp3`).
- **Sinkronisasi Real-Time**: Supabase Realtime (PostgreSQL + WebSocket) pada tabel `draft_sessions`.

### 4.2 Fase 2 (Post-MVP / Pengembangan Lanjutan)
- **Mode Offline / 1 PC**: Toggle atau fallback otomatis ke `BroadcastChannel('draft-room')` tanpa memerlukan konfigurasi Supabase.
- **Dukungan Multi-Game Penuh**: Penambahan preset `hok.json`, Wild Rift, dan Dota 2 beserta urutan fase masing-masing.
- **Kustomisasi Tema & Branding**: Upload/URL logo tim, nama turnamen/match label (mis. *BO3 — Game 1*), serta pilihan tema warna overlay.
- **Proteksi Room**: PIN opsional untuk halaman `/control/[room]` agar tidak bisa diakses pihak luar yang menebak `room_code`.
- **Hover / Pre-Select (Show Hero)**: Menampilkan pratinjau hero yang sedang dipilih sebelum dikunci (*lock*).

---

## 5. Alur Kerja Sistem (End-to-End)

```mermaid
sequenceDiagram
    participant Op as Operator (/control/[room])
    participant DB as Supabase (draft_sessions)
    participant RT as Supabase Realtime (WebSocket)
    participant OBS as OBS Browser Source (/overlay/[room])

    Op->>DB: Update state (pick/ban/score/timer_end_at)
    DB->>RT: Trigger Postgres Changes event
    RT-->>Op: Broadcast state terbaru (konfirmasi sinkron)
    RT-->>OBS: Broadcast state terbaru (< 300ms)
    OBS->>OBS: Render animasi Framer Motion + Putar SFX + Hitung timer lokal
```

---

## 6. Spesifikasi Fungsional

### 6.1 Halaman Lobby (`/`)
- **FR-01**: Pengguna dapat memasukkan `room_code` kustom (atau menghasilkan kode acak) serta memilih `game_type` dan `draft_mode`.
- **FR-02**: Sistem menyediakan tombol langsung untuk membuka `/control/[room]` dan tombol *Copy URL* untuk `/overlay/[room]` agar mudah ditempel ke OBS Studio.

### 6.2 Panel Operator (`/control/[room]`)
- **FR-03 — Pencarian & Filter Hero**:
  - Input teks untuk menyaring hero berdasarkan nama (case-insensitive).
  - Tombol filter role: `All`, `Gold`, `Mid`, `Roam`, `Jungle`, `EXP` (menyesuaikan metadata game aktif).
  - Hero yang sudah masuk daftar `bans` atau `picks` ditampilkan dalam kondisi *disabled* / redup dengan penanda status (*BANNED* / *PICKED*).
- **FR-04 — Kontrol Fase Giliran (`current_phase`)**:
  - Menampilkan banner giliran aktif secara jelas (contoh: `"BLUE BAN 1"`, `"RED PICK 2"`, atau `"DRAFT SELESAI / SWAP PHASE"`).
  - Klik pada hero yang tersedia langsung menambahkan ID hero ke array `bans` atau `picks` sesuai definisi `draftOrder[current_phase]`, lalu menaikkan `current_phase + 1` dan mereset/memulai ulang timer (opsional sesuai pengaturan).
- **FR-05 — Undo**:
  - Membatalkan aksi ban/pick terakhir, menghapus entri hero terakhir dari slot terkait, dan menurunkan `current_phase - 1`.
  - Tombol nonaktif jika `current_phase === 0`.
- **FR-06 — Swap Hero**:
  - Operator dapat mengaktifkan mode *Swap* (atau klik 2 slot pick pada tim yang sama) untuk menukar posisi hero antar slot pick (penting pada fase *hero switching* sebelum match dimulai).
  - Perubahan urutan array `picks.blue` atau `picks.red` langsung tersinkronisasi ke overlay.
- **FR-07 — Reset Draft vs Reset Semua**:
  - **Reset Draft**: Mengosongkan `bans`, `picks`, mengembalikan `current_phase = 0`, dan menghentikan timer, namun **mempertahankan** `blue_team_name`, `red_team_name`, `blue_score`, dan `red_score`.
  - **Reset Match (Opsional dengan konfirmasi)**: Mengembalikan skor dan nama tim ke nilai awal.
- **FR-08 — Kontrol Tim & Skor**:
  - Input nama Tim Biru & Tim Merah (tersimpan saat *blur* atau tombol simpan/debounce agar tidak spamming DB).
  - Tombol `+` dan `-` (minimum `0`) untuk skor masing-masing tim.
  - Tombol **Switch Sides** (opsional): menukar nama tim & skor antara sisi Biru dan Merah untuk game berikutnya dalam seri BO3/BO5.
- **FR-09 — Kontrol Timer**:
  - Tombol **Start / Resume**: Mengatur `timer_end_at = now() + remaining_seconds` dan `is_paused = false`.
  - Tombol **Pause**: Menyimpan sisa waktu (atau membekukan countdown) dan mengatur `is_paused = true`.
  - Tombol **Reset Timer**: Mengatur ulang durasi ke default fase (mis. 30 detik atau 45 detik) dalam kondisi terjeda atau langsung berjalan.
- **FR-10 — Indikator Status Koneksi**:
  - Menampilkan badge status koneksi Realtime (`Connected`, `Reconnecting`, atau `Local Offline Mode`).

### 6.3 Halaman Overlay OBS (`/overlay/[room]`)
- **FR-11 — Background Transparan & Kanvas Tetap**:
  - `html`, `body`, dan kontainer root wajib memiliki `background-color: transparent !important;`.
  - Dimensi kanvas terkunci pada `1920px × 1080px` (`overflow: hidden`) agar posisi elemen selalu presisi di OBS Studio.
- **FR-12 — Visualisasi Draft**:
  - Menampilkan Header Tim Biru (kiri) & Tim Merah (kanan) lengkap dengan nama tim dan skor.
  - Menampilkan Timer & Label Fase aktif di bagian tengah atas/bawah.
  - Menampilkan slot **Ban** (mis. 3 atau 5 slot per tim tergantung mode) dengan efek visual khusus: gambar hero *grayscale* (hitam-putih) + overlay ikon silang merah.
  - Menampilkan 5 slot **Pick** per tim lengkap dengan potret hero, nama hero, dan ikon role.
  - Slot yang sedang mendapat giliran menampilkan indikator animasi aktif (*glow* / *pulse* berwarna biru atau merah).
- **FR-13 — Animasi Transisi (Framer Motion)**:
  - Setiap penambahan hero ke `picks` atau `bans` memicu animasi masuk (*slide/fade/scale*) secara otomatis tanpa reload halaman.
  - Saat terjadi *Swap*, perpindahan posisi slot hero dianimasikan secara halus (`layout` animation).
- **FR-14 — Efek Suara (SFX)**:
  - Memutar `/sfx/ban.mp3` saat jumlah `bans` bertambah.
  - Memutar `/sfx/lock.mp3` saat jumlah `picks` bertambah.
  - Memutar `/sfx/timer_warning.mp3` saat sisa waktu menyentuh ambang batas (mis. 5 detik terakhir) ketika timer aktif.
  - Tidak memutar SFX saat halaman pertama kali dibuka (*initial hydration*).

---

## 7. Arsitektur Teknis & Struktur Proyek

### 7.1 Struktur Folder (Next.js App Router)
```text
drafter/
├── public/
│   ├── heroes/
│   │   ├── mlbb/               # Potret hero .webp (lebar maks 300–400px)
│   │   └── hok/                # Potret hero HoK .webp
│   ├── roles/                  # gold.svg, mid.svg, roam.svg, jungle.svg, exp.svg
│   └── sfx/                    # lock.mp3, ban.mp3, timer_warning.mp3
├── src/
│   ├── data/
│   │   ├── mlbb.json           # Daftar metadata hero MLBB
│   │   └── hok.json            # Daftar metadata hero HoK
│   ├── lib/
│   │   ├── supabase.ts         # Inisialisasi Supabase Client
│   │   ├── draftOrder.ts       # Definisi urutan giliran ban/pick (Tournament vs Ranked)
│   │   └── syncChannel.ts      # Abstraksi sinkronisasi (Supabase Realtime / BroadcastChannel)
│   ├── components/
│   │   ├── control/            # HeroGrid, PhaseBanner, TeamControls, TimerControls
│   │   └── overlay/            # OverlayCanvas, PickSlot, BanSlot, ScoreHeader, CountdownTimer
│   └── app/
│       ├── page.tsx            # Lobby pembuat/pemilih room
│       ├── control/
│       │   └── [room]/page.tsx # Panel operator
│       └── overlay/
│           └── [room]/page.tsx # Browser Source OBS (1920x1080 transparan)
```

### 7.2 Struktur Data Hero Lokal (`src/data/mlbb.json`)
Data hero disimpan secara statis di sisi aplikasi untuk memuat secara instan tanpa membebani kuota baca database:
```json
[
  {
    "id": "fanny",
    "name": "Fanny",
    "role": "jungle",
    "image": "/heroes/mlbb/fanny.webp"
  },
  {
    "id": "chou",
    "name": "Chou",
    "role": "exp",
    "image": "/heroes/mlbb/chou.webp"
  }
]
```

### 7.3 Skema Database Supabase (`draft_sessions`)
Aktifkan **Realtime Replication** untuk tabel ini melalui menu `Database → Replication` di dashboard Supabase.

```sql
create table draft_sessions (
  room_code text primary key,
  game_type text default 'mlbb',
  draft_mode text default 'tournament', -- 'tournament' atau 'ranked'
  blue_team_name text default 'BLUE TEAM',
  red_team_name text default 'RED TEAM',
  blue_score int default 0,
  red_score int default 0,
  bans jsonb default '{"blue": [], "red": []}'::jsonb,
  picks jsonb default '{"blue": [], "red": []}'::jsonb,
  current_phase int default 0,          -- Index urutan giliran dari draftOrder.ts
  timer_end_at timestamptz null,        -- Waktu target hitung mundur habis
  is_paused boolean default true,
  updated_at timestamptz default now()
);
```

### 7.4 Strategi Sinkronisasi Timer (`timer_end_at`)
- Aplikasi **dilarang** menulis angka detik (`29, 28, 27...`) ke database setiap detik untuk menghindari pemborosan kuota dan jitter jaringan.
- Database hanya menyimpan satu timestamp target (`timer_end_at`), misalnya `now() + 30 detik`.
- Baik `/control/[room]` maupun `/overlay/[room]` menjalankan `setInterval` / `requestAnimationFrame` lokal untuk menghitung `Math.max(0, Math.ceil((new Date(timer_end_at).getTime() - Date.now()) / 1000))`.

### 7.5 Spesifikasi Urutan Draft (`src/lib/draftOrder.ts`)
Setiap langkah pada array `draftOrder` memiliki bentuk:
```ts
export interface DraftStep {
  phase: number;
  team: 'blue' | 'red';
  action: 'ban' | 'pick';
  slotIndex: number;
  label: string;        // Contoh: "BLUE BAN 1", "RED PICK 2"
  durationSec: number;  // Default durasi giliran (mis. 30 atau 45 detik)
}
```
Preset awal yang disediakan:
- **`tournament` (MPL 10-Ban Standard)**: Fase Ban 1 (6 ban) → Fase Pick 1 (6 pick: B1, R1-R2, B2-B3, R3) → Fase Ban 2 (4 ban) → Fase Pick 2 (4 pick: R4, B4-B5, R5).
- **`ranked` (6-Ban / 10-Ban Ranked)**: Urutan ban beruntun diikuti urutan pick 1-2-2-2-2-1.

---

## 8. Kebutuhan Non-Fungsional (NFR)

1. **Performa Aset**:
   - Semua gambar hero di `public/heroes/` wajib dikonversi ke format `.webp` dengan lebar maksimum `300–400px` untuk mencegah lonjakan RAM/CPU di OBS Studio.
   - Ikon role menggunakan format `.svg` ringan.
2. **Responsivitas**:
   - `/control/[room]` harus nyaman digunakan pada layar desktop maupun mobile (HP/tablet) saat operator bekerja di lokasi turnamen.
   - `/overlay/[room]` terkunci pada rasio 16:9 (`1920×1080`) tanpa scrollbar.
3. **Ketahanan & Fallback**:
   - Jika room belum ada di Supabase saat `/control/[room]` dibuka, sistem otomatis melakukan `upsert` membuat sesi default.
   - Mode offline/1-PC menggunakan `BroadcastChannel('draft-room')` sebagai adapter pengganti Supabase Realtime.
4. **Keamanan Dasar (RLS)**:
   - Untuk MVP, Row Level Security (RLS) dapat mengizinkan read/write berdasarkan `room_code` (publik dengan kode room unik), dan pada Fase 2 dapat ditambahkan validasi PIN/token operator.

---

## 9. Integrasi OBS Studio & Deployment

### 9.1 Deployment (Vercel)
1. Hubungkan repositori ke **Vercel**.
2. Konfigurasikan Environment Variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Deploy aplikasi hingga URL produksi aktif.

### 9.2 Pengaturan di OBS Studio
1. Pada panel **Sources**, klik `+` → pilih **Browser**.
2. Masukkan URL: `https://<domain-proyek>.vercel.app/overlay/<room_code>`.
3. Atur **Width**: `1920` dan **Height**: `1080`.
4. **Kosongkan kolom Custom CSS** bawaan OBS agar aturan `background-color: transparent` dari aplikasi berjalan semestinya.
5. Centang **Control audio via OBS** apabila fitur SFX diaktifkan agar volume dapat dikontrol dari *Audio Mixer* OBS.
6. Buka `https://<domain-proyek>.vercel.app/control/<room_code>` di browser terpisah atau HP untuk mulai mengendalikan overlay.

---

## 10. Risiko, Edge Cases, & Mitigasi

| Risiko / Edge Case | Dampak | Mitigasi |
| :--- | :--- | :--- |
| **Supabase Free Tier Auto-Pause** (~7 hari tidak aktif) | Database mati mendadak saat hari turnamen | Tambahkan pengingat operasional untuk login ke dashboard Supabase & klik **Restore** H-1 sebelum live streaming; sediakan Mode Offline (`BroadcastChannel`) sebagai cadangan. |
| **Salah Klik Operator saat Draft Berjalan** | Hero yang salah tampil di layar live | Sediakan tombol **Undo** 1-klik yang langsung membatalkan slot terakhir & mengembalikan fase. |
| **Perbedaan Jam (Clock Skew) antar Perangkat** | Timer terlihat beda 1–2 detik antara operator dan OBS | Gunakan timestamp UTC (`timestamptz`) dari server/ISO string; opsional hitung offset waktu server saat inisialisasi. |
| **Autoplay Audio Diblokir Browser** | SFX tidak berbunyi di browser biasa | Di OBS Browser Source audio umumnya diizinkan secara default; pastikan pemutaran SFX dibungkus `try/catch` agar tidak memicu crash UI jika diblokir. |
| **Koneksi Internet Terputus Sementara** | Update tertunda atau tidak masuk ke OBS | Tampilkan indikator status koneksi di panel operator dan otomatis melakukan *re-fetch* state terbaru saat koneksi pulih. |

---

## 11. Kriteria Penerimaan (Acceptance Criteria) MVP

- [ ] Operator dapat membuka `/control/room1`, mencari hero berdasarkan nama/role, dan melakukan urutan ban/pick dari awal hingga selesai sesuai preset `tournament`.
- [ ] Setiap aksi di `/control/room1` tercermin secara real-time di `/overlay/room1` tanpa perlu refresh halaman.
- [ ] Fitur **Undo**, **Swap**, **Reset Draft**, ubah nama tim, ubah skor, dan kontrol timer (**Start/Pause/Reset**) berfungsi dan tersinkronisasi penuh.
- [ ] Halaman `/overlay/room1` tampil dengan latar belakang transparan sempurna pada resolusi `1920×1080` di OBS Studio dengan animasi hero masuk dan efek grayscale + silang merah untuk hero yang di-ban.
- [ ] Timer berjalan mulus di kedua halaman menggunakan satu kolom `timer_end_at` tanpa pembaruan database per detik.
