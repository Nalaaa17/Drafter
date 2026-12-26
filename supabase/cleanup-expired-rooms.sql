-- Opsional: jalankan di Supabase SQL Editor jika ingin pembersihan otomatis terjadwal di sisi server (pg_cron)
-- Menghapus baris draft_sessions yang tidak aktif lebih dari 48 jam.
-- Catatan: Aplikasi DRAFTER juga otomatis membersihkan room kedaluwarsa + folder Storage-nya
-- setiap kali operator membuka/membuat room baru dalam mode Realtime Cloud.

select cron.schedule(
  'cleanup-expired-draft-sessions',
  '0 * * * *',
  $$
    delete from public.draft_sessions
    where updated_at < now() - interval '48 hours';
  $$
);
