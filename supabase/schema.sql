-- Run this once in Supabase → SQL Editor.
-- One row per student. Row Level Security: a student can read/write ONLY their own row.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

drop policy if exists "own select" on public.profiles;
drop policy if exists "own insert" on public.profiles;
drop policy if exists "own update" on public.profiles;
drop policy if exists "own delete" on public.profiles;
create policy "own select" on public.profiles for select using (auth.uid() = id);
create policy "own insert" on public.profiles for insert with check (auth.uid() = id);
create policy "own update" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "own delete" on public.profiles for delete using (auth.uid() = id);
