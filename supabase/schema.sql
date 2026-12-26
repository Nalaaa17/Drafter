-- Skema database & storage Supabase untuk DRAFTER Realtime Cloud
-- Jalankan seluruh script ini di Supabase Dashboard -> SQL Editor

-- 1. Tabel draft_sessions (satu kolom state jsonb untuk seluruh data room, draft, branding & custom overlay)
create table if not exists public.draft_sessions (
  room_id text primary key,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

-- 2. Aktifkan Realtime untuk tabel draft_sessions
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'draft_sessions'
  ) then
    alter publication supabase_realtime add table public.draft_sessions;
  end if;
end $$;

-- 3. Row Level Security (akses publik untuk room draft)
alter table public.draft_sessions enable row level security;

drop policy if exists "Allow public read/write draft_sessions" on public.draft_sessions;
create policy "Allow public read/write draft_sessions"
  on public.draft_sessions
  for all
  using (true)
  with check (true);

-- 4. Bucket Storage publik 'drafter-assets' untuk logo & custom overlay
insert into storage.buckets (id, name, public)
values ('drafter-assets', 'drafter-assets', true)
on conflict (id) do update set public = true;

-- Kebijakan akses Storage bucket 'drafter-assets'
drop policy if exists "Public read drafter-assets" on storage.objects;
create policy "Public read drafter-assets"
  on storage.objects
  for select
  using (bucket_id = 'drafter-assets');

drop policy if exists "Public insert drafter-assets" on storage.objects;
create policy "Public insert drafter-assets"
  on storage.objects
  for insert
  with check (bucket_id = 'drafter-assets');

drop policy if exists "Public delete drafter-assets" on storage.objects;
create policy "Public delete drafter-assets"
  on storage.objects
  for delete
  using (bucket_id = 'drafter-assets');
