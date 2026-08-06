-- PersonalDash Supabase schema
-- Run this in the Supabase SQL editor after creating a project.

-- Single JSON payload per user (simple portfolio-grade sync)
create table if not exists public.user_data (
  user_id uuid primary key references auth.users (id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_data enable row level security;

create policy "Users can read own data"
  on public.user_data for select
  using (auth.uid() = user_id);

create policy "Users can insert own data"
  on public.user_data for insert
  with check (auth.uid() = user_id);

create policy "Users can update own data"
  on public.user_data for update
  using (auth.uid() = user_id);

-- Receipts storage bucket (create via Dashboard or):
-- insert into storage.buckets (id, name, public) values ('receipts', 'receipts', true);

-- Storage policies (run after bucket exists):
-- create policy "Users can upload own receipts"
--   on storage.objects for insert
--   with check (bucket_id = 'receipts' and auth.uid()::text = (storage.foldername(name))[1]);
--
-- create policy "Users can read own receipts"
--   on storage.objects for select
--   using (bucket_id = 'receipts' and auth.uid()::text = (storage.foldername(name))[1]);
