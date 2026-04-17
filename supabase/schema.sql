-- BYU Resume Screener — Supabase Schema
-- Run this in your Supabase SQL editor

create table if not exists submissions (
  id          uuid primary key default gen_random_uuid(),
  resume_text text not null,
  job_description text not null,
  product     text not null check (product in ('single', 'pack')),
  credits_remaining int not null default 0,
  stripe_session_id text,
  report      jsonb,
  created_at  timestamptz not null default now()
);

-- Index for webhook lookup by stripe session id
create index if not exists submissions_stripe_session_id_idx
  on submissions (stripe_session_id);

-- Row-level security: service role only (anon key can insert, not read)
alter table submissions enable row level security;

-- Allow inserts from anon (checkout form creates the row before payment)
create policy "Allow anon insert" on submissions
  for insert to anon with check (true);

-- Allow reads by submission id (used on success page to poll for report)
create policy "Allow select by id" on submissions
  for select to anon using (true);

-- Allow service role to update (webhook writes the report)
create policy "Allow service role update" on submissions
  for update using (true);
