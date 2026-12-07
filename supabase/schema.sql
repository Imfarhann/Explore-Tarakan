create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.places (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  type text not null check (type in ('attraction', 'food', 'lodging')),
  category text not null,
  name_id text not null,
  name_en text not null,
  summary_id text,
  summary_en text,
  description_id text,
  description_en text,
  lat double precision not null default 0 check (lat between -90 and 90),
  lng double precision not null default 0 check (lng between -180 and 180),
  address text,
  price_min integer not null default 0 check (price_min >= 0),
  price_max integer not null default 0 check (price_max >= 0 and price_max >= price_min),
  price_level smallint check (price_level between 1 and 3),
  opening_hours jsonb not null default '{}'::jsonb,
  visit_duration_min integer check (visit_duration_min > 0),
  popularity smallint not null default 3 check (popularity between 1 and 5),
  tags text[] not null default '{}'::text[],
  tips_id text,
  tips_en text,
  cover_image text,
  gallery text[] not null default '{}'::text[],
  maps_url text,
  is_published boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title_id text not null,
  title_en text not null,
  body_id text not null,
  body_en text not null,
  cover_image text,
  related_place_ids uuid[] not null default '{}'::uuid[],
  is_published boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.articles
  add column if not exists updated_at timestamptz not null default now();

drop trigger if exists articles_set_updated_at on public.articles;
create trigger articles_set_updated_at
before update on public.articles
for each row
execute function public.set_updated_at();

create table if not exists public.itineraries (
  id text primary key default lower(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
  params jsonb not null,
  result jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists places_type_published_idx on public.places (type, is_published);
create index if not exists places_tags_idx on public.places using gin (tags);

drop trigger if exists places_set_updated_at on public.places;
create trigger places_set_updated_at
before update on public.places
for each row
execute function public.set_updated_at();

alter table public.places enable row level security;
alter table public.articles enable row level security;
alter table public.itineraries enable row level security;

drop policy if exists "places_public_read_published" on public.places;
create policy "places_public_read_published"
on public.places
for select
to anon, authenticated
using (is_published = true);

drop policy if exists "articles_public_read_published" on public.articles;
create policy "articles_public_read_published"
on public.articles
for select
to anon, authenticated
using (is_published = true);

drop policy if exists "itineraries_public_read" on public.itineraries;
create policy "itineraries_public_read"
on public.itineraries
for select
to anon, authenticated
using (true);

drop policy if exists "itineraries_public_insert" on public.itineraries;
create policy "itineraries_public_insert"
on public.itineraries
for insert
to anon, authenticated
with check (true);

-- Grants for Supabase API roles. RLS policies above still restrict row access.
grant usage on schema public to anon, authenticated;

grant select on table public.places to anon, authenticated;
grant select on table public.articles to anon, authenticated;
grant select, insert on table public.itineraries to anon, authenticated;

grant all privileges on table public.places to service_role;
grant all privileges on table public.articles to service_role;
grant all privileges on table public.itineraries to service_role;

