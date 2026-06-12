-- DurianSense — Supabase schema (Phase 1 foundation)
-- Run this in your Supabase project: SQL Editor -> paste -> Run.
-- Safe to re-run (uses IF NOT EXISTS / CREATE OR REPLACE where possible).

-- ---------------------------------------------------------------------------
-- Enums (mirror src/lib/types.ts: Role, Plan)
-- ---------------------------------------------------------------------------
do $$ begin
  create type user_role as enum ('middleman', 'consumer');
exception when duplicate_object then null; end $$;

do $$ begin
  create type user_plan as enum ('trial', 'month1', 'month2', 'consumer');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- profiles: one row per auth user (extends auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id               uuid primary key references auth.users (id) on delete cascade,
  role             user_role   not null,
  first_name       text        not null,  -- middleman: first name; consumer: nickname
  last_name        text,
  shop_name        text,
  email            text        not null,
  shop_photo_path  text,                  -- path in the 'shop-photos' storage bucket
  shop_location    text,
  commercial_reg_no text,
  plan             user_plan   not null default 'consumer',
  created_at       timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- analyses: one row per durian analysis (mirrors AnalysisRecord)
-- ---------------------------------------------------------------------------
create table if not exists public.analyses (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  created_at  timestamptz not null default now(),
  photo_stem_path   text,  -- paths in the 'durian-photos' storage bucket
  photo_body_path   text,
  photo_bottom_path text,
  audio_path        text,
  result      jsonb not null,  -- AnalysisResult
  chat        jsonb not null default '[]'::jsonb  -- ChatMessage[]
);

create index if not exists analyses_user_created_idx
  on public.analyses (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Row-Level Security: users may only read/write their own rows
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.analyses enable row level security;

drop policy if exists "profiles: self access" on public.profiles;
create policy "profiles: self access" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "analyses: owner access" on public.analyses;
create policy "analyses: owner access" on public.analyses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Storage buckets (private) for durian + shop photos and knock audio.
-- Bucket creation is idempotent; policies restrict access to the owner.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
  values ('durian-photos', 'durian-photos', false)
  on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
  values ('shop-photos', 'shop-photos', false)
  on conflict (id) do nothing;

drop policy if exists "durian-photos: owner access" on storage.objects;
create policy "durian-photos: owner access" on storage.objects
  for all
  using (bucket_id = 'durian-photos' and owner = auth.uid())
  with check (bucket_id = 'durian-photos' and owner = auth.uid());

drop policy if exists "shop-photos: owner access" on storage.objects;
create policy "shop-photos: owner access" on storage.objects
  for all
  using (bucket_id = 'shop-photos' and owner = auth.uid())
  with check (bucket_id = 'shop-photos' and owner = auth.uid());
