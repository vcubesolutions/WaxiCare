-- ============================================================
--  WaxiCare – Supabase Database Schema
--  Run this in your Supabase SQL Editor
-- ============================================================

-- Enable UUID extension (already enabled by default in Supabase)
create extension if not exists "uuid-ossp";

-- ── babies table ──────────────────────────────────────────────
create table if not exists public.babies (
  id           uuid primary key default uuid_generate_v4(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  parent_name  text not null,
  baby_name    text not null,
  dob          date not null,
  mobile       text not null,
  whatsapp     text,
  email        text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- Index for fast user queries
create index if not exists babies_user_id_idx on public.babies(user_id);
create index if not exists babies_dob_idx on public.babies(dob);

-- Auto-update updated_at
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_updated_at on public.babies;
create trigger set_updated_at
  before update on public.babies
  for each row execute function public.handle_updated_at();


-- ── Row-Level Security ────────────────────────────────────────
alter table public.babies enable row level security;

-- Users can only see their own babies
create policy "Users can view own babies"
  on public.babies for select
  using (auth.uid() = user_id);

-- Users can insert their own babies
create policy "Users can insert own babies"
  on public.babies for insert
  with check (auth.uid() = user_id);

-- Users can update their own babies
create policy "Users can update own babies"
  on public.babies for update
  using (auth.uid() = user_id);

-- Users can delete their own babies
create policy "Users can delete own babies"
  on public.babies for delete
  using (auth.uid() = user_id);


-- ============================================================
--  Optional: vaccine_records table (for tracking completions)
-- ============================================================

create table if not exists public.vaccine_records (
  id           uuid primary key default uuid_generate_v4(),
  baby_id      uuid not null references public.babies(id) on delete cascade,
  vaccine_name text not null,
  due_date     date not null,
  given_date   date,
  status       text not null default 'pending' check (status in ('pending', 'completed', 'missed')),
  notes        text,
  unique (baby_id, vaccine_name),
  created_at   timestamptz not null default now()
);

create index if not exists vaccine_records_baby_idx on public.vaccine_records(baby_id);

alter table public.vaccine_records enable row level security;

create policy "Users can manage own vaccine records"
  on public.vaccine_records for all
  using (
    baby_id in (
      select id from public.babies where user_id = auth.uid()
    )
  );
