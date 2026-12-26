-- =====================================================================
-- İnüRota - Supabase veritabani semasi
-- Supabase Dashboard > SQL Editor > New query > bu dosyanin tamamini
-- yapistir > RUN.  (Sonra seed.sql dosyasini calistir.)
-- RLS butun tablolarda ACIK. Kapatmayin (Hafta 9).
-- =====================================================================

-- ---------- 1) Yonetici listesi ----------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

create policy "Kendi admin kaydini gorebilir"
  on public.admins for select to authenticated
  using ( (select auth.uid()) = user_id );

-- Policy'lerde kullanilan yardimci fonksiyon.
-- security definer: admins tablosunu RLS'ye takilmadan okur.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins a where a.user_id = (select auth.uid())
  );
$$;

-- ---------- 2) Birimler (ofis / bina) ----------
create table if not exists public.units (
  id bigint generated always as identity primary key,
  name_tr text not null,
  name_en text,
  name_ar text,
  building text not null,
  floor text,
  latitude double precision not null,
  longitude double precision not null,
  opens_at text not null default '08:30',   -- "SS:DD"
  closes_at text not null default '17:00',
  phone text,
  is_faculty boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.units enable row level security;

-- ---------- 3) Islemler ----------
create table if not exists public.procedures (
  id bigint generated always as identity primary key,
  title_tr text not null,
  title_en text,
  title_ar text,
  description_tr text,
  description_en text,
  description_ar text,
  category text not null check (category in ('belgeler','kart','staj','ders_kaydi','burs')),
  keywords text[] not null default '{}',
  estimated_time text,          -- ornek: "1-2 gun"
  fee text,                     -- ornek: "50 TL" / "Ucretsiz"
  source text,                  -- bilginin kaynagi (birim / web sitesi)
  is_popular boolean not null default false,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
alter table public.procedures enable row level security;

-- ---------- 4) Adimlar ----------
create table if not exists public.steps (
  id bigint generated always as identity primary key,
  procedure_id bigint not null references public.procedures (id) on delete cascade,
  step_order int not null,
  title_tr text not null,
  title_en text,
  title_ar text,
  documents_tr text,            -- virgulle ayrilmis belge listesi
  documents_en text,
  documents_ar text,
  unit_id bigint references public.units (id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists steps_procedure_idx on public.steps (procedure_id, step_order);
alter table public.steps enable row level security;

-- ---------- 5) Bildirimler ("Bu bilgi yanlis") ----------
create table if not exists public.reports (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  procedure_id bigint references public.procedures (id) on delete set null,
  message text not null check (char_length(trim(message)) > 0),
  photo_path text,              -- Storage icindeki dosya yolu
  latitude double precision,
  longitude double precision,
  status text not null default 'open' check (status in ('open','reviewing','resolved')),
  created_at timestamptz not null default now()
);
create index if not exists reports_user_idx on public.reports (user_id);
alter table public.reports enable row level security;

-- ---------- 6) Yararli oldu mu? oylamasi ----------
create table if not exists public.procedure_votes (
  procedure_id bigint not null references public.procedures (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  is_helpful boolean not null,
  updated_at timestamptz not null default now(),
  primary key (procedure_id, user_id)
);
alter table public.procedure_votes enable row level security;

-- =====================================================================
-- TABLO YETKILERI (Yeni Supabase projelerinde acikca tanimlanmalidir)
-- Guvenlik yine asagidaki RLS policy'leri ile sinirlanir.
-- =====================================================================
grant usage on schema public to authenticated;
grant select on public.admins to authenticated;
grant select, insert, update, delete on public.units, public.procedures, public.steps, public.reports, public.procedure_votes to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.is_admin() to authenticated;

-- =====================================================================
-- RLS POLICY'LERI
-- =====================================================================

-- Units / procedures / steps: giris yapan herkes okur, yalnizca admin yazar.
create policy "Units okunabilir" on public.units for select to authenticated using ( true );
create policy "Units admin ekler" on public.units for insert to authenticated with check ( (select public.is_admin()) );
create policy "Units admin gunceller" on public.units for update to authenticated using ( (select public.is_admin()) ) with check ( (select public.is_admin()) );
create policy "Units admin siler" on public.units for delete to authenticated using ( (select public.is_admin()) );

create policy "Procedures okunabilir" on public.procedures for select to authenticated using ( true );
create policy "Procedures admin ekler" on public.procedures for insert to authenticated with check ( (select public.is_admin()) );
create policy "Procedures admin gunceller" on public.procedures for update to authenticated using ( (select public.is_admin()) ) with check ( (select public.is_admin()) );
create policy "Procedures admin siler" on public.procedures for delete to authenticated using ( (select public.is_admin()) );

create policy "Steps okunabilir" on public.steps for select to authenticated using ( true );
create policy "Steps admin ekler" on public.steps for insert to authenticated with check ( (select public.is_admin()) );
create policy "Steps admin gunceller" on public.steps for update to authenticated using ( (select public.is_admin()) ) with check ( (select public.is_admin()) );
create policy "Steps admin siler" on public.steps for delete to authenticated using ( (select public.is_admin()) );

-- Reports: kullanici yalnizca KENDI bildirimlerini gorur/ekler/gunceller/siler.
-- Admin hepsini gorur ve durumunu (status) gunceller.
create policy "Kendi bildirimini veya admin hepsini gorur"
  on public.reports for select to authenticated
  using ( (select auth.uid()) = user_id or (select public.is_admin()) );

create policy "Kendi bildirimini ekler"
  on public.reports for insert to authenticated
  with check ( (select auth.uid()) = user_id );

create policy "Kendi bildirimini veya admin gunceller"
  on public.reports for update to authenticated
  using ( (select auth.uid()) = user_id or (select public.is_admin()) )
  with check ( (select auth.uid()) = user_id or (select public.is_admin()) );

create policy "Kendi bildirimini veya admin siler"
  on public.reports for delete to authenticated
  using ( (select auth.uid()) = user_id or (select public.is_admin()) );

-- Procedure votes: herkes oy sayilarini gorur; kullanici yalnizca kendi oyunu verir/gunceller/siler.
create policy "Oylamalar okunabilir"
  on public.procedure_votes for select to authenticated using ( true );

create policy "Kendi oyunu verir"
  on public.procedure_votes for insert to authenticated
  with check ( (select auth.uid()) = user_id );

create policy "Kendi oyunu gunceller"
  on public.procedure_votes for update to authenticated
  using ( (select auth.uid()) = user_id )
  with check ( (select auth.uid()) = user_id );

create policy "Kendi oyunu siler"
  on public.procedure_votes for delete to authenticated
  using ( (select auth.uid()) = user_id );

-- Islem guncellenince updated_at otomatik yenilensin.
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists procedures_touch on public.procedures;
create trigger procedures_touch before update on public.procedures
  for each row execute function public.touch_updated_at();

-- =====================================================================
-- STORAGE: bildirim fotograflari (ozel / private bucket)
-- Dosya yolu: <user_id>/<zaman>.jpg
-- =====================================================================
insert into storage.buckets (id, name, public)
values ('report-photos', 'report-photos', false)
on conflict (id) do nothing;

create policy "Kendi klasorune foto yukler"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'report-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Kendi fotosunu veya admin hepsini gorur"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'report-photos'
    and ( (storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_admin()) )
  );

create policy "Kendi fotosunu siler"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'report-photos'
    and ( (storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_admin()) )
  );
