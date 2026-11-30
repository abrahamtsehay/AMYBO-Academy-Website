-- AMYBO Academy — Supabase schema
-- Run this once in the Supabase dashboard: SQL Editor → New query → paste → Run.
-- Safe to re-run: it uses IF NOT EXISTS / OR REPLACE where possible.

-- ─────────────────────────────────────────────────────────────
-- Admins: only users listed here can manage content.
-- ─────────────────────────────────────────────────────────────
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

-- Users may check whether they themselves are an admin; nobody can write via the API.
drop policy if exists "admins: read own row" on public.admins;
create policy "admins: read own row" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated, anon;

-- ─────────────────────────────────────────────────────────────
-- Shared helpers
-- ─────────────────────────────────────────────────────────────
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ─────────────────────────────────────────────────────────────
-- Tutorials
-- title / summary / body are JSON objects: {"en": "...", "am": "..."}
-- ─────────────────────────────────────────────────────────────
create table if not exists public.tutorials (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title jsonb not null default '{}'::jsonb,
  summary jsonb not null default '{}'::jsonb,
  body jsonb not null default '{}'::jsonb,
  category text not null,
  level text not null default 'beginner' check (level in ('beginner', 'intermediate', 'advanced')),
  duration_minutes int check (duration_minutes between 1 and 600),
  youtube_id text check (youtube_id is null or youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  related_video_ids text[] not null default '{}',
  image text,
  tags text[] not null default '{}',
  featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'in_review', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null
);
create index if not exists tutorials_status_published_idx on public.tutorials (status, published_at desc);
drop trigger if exists tutorials_touch on public.tutorials;
create trigger tutorials_touch before update on public.tutorials
  for each row execute function public.touch_updated_at();

alter table public.tutorials enable row level security;
drop policy if exists "tutorials: public reads published" on public.tutorials;
create policy "tutorials: public reads published" on public.tutorials
  for select to anon, authenticated using (status = 'published' or (select public.is_admin()));
drop policy if exists "tutorials: admins write" on public.tutorials;
create policy "tutorials: admins write" on public.tutorials
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- ─────────────────────────────────────────────────────────────
-- Articles (blog + news)
-- ─────────────────────────────────────────────────────────────
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('blog', 'news')),
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title jsonb not null default '{}'::jsonb,
  excerpt jsonb not null default '{}'::jsonb,
  body jsonb not null default '{}'::jsonb,
  category text not null,
  tags text[] not null default '{}',
  image text,
  image_alt jsonb not null default '{}'::jsonb,
  author_name text not null default 'AMYBO Academy',
  author_role jsonb,
  source_url text check (source_url is null or source_url ~ '^https?://'),
  source_name text,
  featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'in_review', 'published')),
  reviewed_by uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null,
  unique (kind, slug),
  -- News can only be published after a person has reviewed it.
  constraint news_requires_review check (kind <> 'news' or status <> 'published' or reviewed_at is not null)
);
create index if not exists articles_kind_status_idx on public.articles (kind, status, published_at desc);
drop trigger if exists articles_touch on public.articles;
create trigger articles_touch before update on public.articles
  for each row execute function public.touch_updated_at();

alter table public.articles enable row level security;
drop policy if exists "articles: public reads published" on public.articles;
create policy "articles: public reads published" on public.articles
  for select to anon, authenticated using (status = 'published' or (select public.is_admin()));
drop policy if exists "articles: admins write" on public.articles;
create policy "articles: admins write" on public.articles
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- ─────────────────────────────────────────────────────────────
-- Contact form messages (inserted by the server with the service-role key)
-- ─────────────────────────────────────────────────────────────
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) <= 100),
  email text not null check (char_length(email) <= 200),
  category text not null,
  subject text not null check (char_length(subject) <= 150),
  message text not null check (char_length(message) <= 5000),
  locale text not null default 'en',
  ip_hash text,
  handled boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.contact_messages enable row level security;
-- No insert policy: the public cannot write directly. Only admins can read/update/delete.
drop policy if exists "messages: admins read" on public.contact_messages;
create policy "messages: admins read" on public.contact_messages
  for select to authenticated using ((select public.is_admin()));
drop policy if exists "messages: admins update" on public.contact_messages;
create policy "messages: admins update" on public.contact_messages
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "messages: admins delete" on public.contact_messages;
create policy "messages: admins delete" on public.contact_messages
  for delete to authenticated using ((select public.is_admin()));

-- ─────────────────────────────────────────────────────────────
-- Image storage: public bucket "media"; only admins can upload/replace/delete.
-- ─────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media: admins insert" on storage.objects;
create policy "media: admins insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and (select public.is_admin()));
drop policy if exists "media: admins update" on storage.objects;
create policy "media: admins update" on storage.objects
  for update to authenticated using (bucket_id = 'media' and (select public.is_admin()));
drop policy if exists "media: admins delete" on storage.objects;
create policy "media: admins delete" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and (select public.is_admin()));

-- ─────────────────────────────────────────────────────────────
-- After creating your admin user (Authentication → Users → Add user),
-- make that user an admin by running (replace the email):
--
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'you@example.com';
-- ─────────────────────────────────────────────────────────────
