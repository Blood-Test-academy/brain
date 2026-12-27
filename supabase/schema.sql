create table if not exists public.certificates (
  certificate_id text primary key,
  candidate_name text not null,
  skill_title text not null,
  domain_label text not null default '',
  track_code text not null default '',
  score integer not null default 0,
  total_questions integer not null default 0,
  percentage integer not null default 0,
  grade_label text not null default '',
  issued_at timestamptz not null,
  issued_date text not null default '',
  affiliation text not null default '',
  role text not null default '',
  created_at timestamptz not null default now()
);
alter table public.certificates enable row level security;
drop policy if exists "Public can create certificate records" on public.certificates;
create policy "Public can create certificate records" on public.certificates for insert to anon
with check (length(trim(certificate_id)) between 8 and 64 and length(trim(candidate_name)) between 1 and 120 and length(trim(skill_title)) between 1 and 180 and score >= 0 and total_questions > 0 and score <= total_questions and percentage between 0 and 100);
drop policy if exists "Public can verify certificate records" on public.certificates;
create policy "Public can verify certificate records" on public.certificates for select to anon using (true);
grant usage on schema public to anon;
grant insert, select on public.certificates to anon;
