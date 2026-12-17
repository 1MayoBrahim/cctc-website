-- ╔═══════════════════════════════════════════════════════════════════════════╗
-- ║  CCTC — initial schema (Phase 2.5)                                         ║
-- ║  See docs/01-phase1-audit-and-plan.md §5.3 (data model) & §5.4 (RLS).      ║
-- ║                                                                            ║
-- ║  Principles:                                                               ║
-- ║    • Row-Level Security ON for every app-schema table.                     ║
-- ║    • Owner-reads-own / staff-reads-all / super_admin-mutates-roles.        ║
-- ║    • No hard deletes on donations/receipts/audit_log.                      ║
-- ║    • All text locales use fr/en; content tables carry both.                ║
-- ╚═══════════════════════════════════════════════════════════════════════════╝

create extension if not exists "pgcrypto" with schema extensions;
create extension if not exists "pg_trgm" with schema extensions;
create extension if not exists "citext" with schema extensions;

-- ─── Enums ──────────────────────────────────────────────────────────────────
do $$ begin
  create type public.user_role as enum ('visitor','member','volunteer','staff','admin','super_admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.publish_status as enum ('draft','published','archived');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.donation_freq as enum ('one_time','monthly');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.donation_status as enum ('pending','succeeded','failed','refunded');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.intake_status as enum ('new','triage','in_service','closed','rejected');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.locale_code as enum ('fr','en');
exception when duplicate_object then null; end $$;

-- ─── Helper: updated_at trigger ─────────────────────────────────────────────
create or replace function public.tg_touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ─── profiles (forward-declared so helpers can reference it) ────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  phone text,
  full_name text,
  locale public.locale_code not null default 'fr',
  role public.user_role not null default 'visitor',
  dob date,
  address text, city text, province text, postal text, country text default 'CA',
  arrival_date_canada date,
  languages text[] default array['fr']::text[],
  consent_marketing boolean not null default false,
  consent_analytics boolean not null default false,
  consent_updated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists profiles_role_idx on public.profiles(role);
create index if not exists profiles_email_trgm on public.profiles using gin (email extensions.gin_trgm_ops);

drop trigger if exists touch_profiles on public.profiles;
create trigger touch_profiles before update on public.profiles
  for each row execute function public.tg_touch_updated_at();

alter table public.profiles enable row level security;

-- Role helpers
create or replace function public.is_staff(uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = uid and role in ('staff','admin','super_admin')
  );
$$;

create or replace function public.is_admin(uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = uid and role in ('admin','super_admin')
  );
$$;

-- Auto-create profile on auth signup
create or replace function public.tg_handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email)
    on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.tg_handle_new_user();

-- ─── members ────────────────────────────────────────────────────────────────
create table if not exists public.members (
  id uuid primary key default extensions.gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  status text not null default 'active',
  membership_year int not null,
  paid_at timestamptz,
  amount_cents int,
  card_id text,
  created_at timestamptz not null default now()
);
alter table public.members enable row level security;

-- ─── volunteers ─────────────────────────────────────────────────────────────
create table if not exists public.volunteers (
  id uuid primary key default extensions.gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  status text not null default 'pending',
  availability jsonb not null default '{}'::jsonb,
  skills text[] not null default array[]::text[],
  background_check_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.volunteers enable row level security;

-- ─── media ──────────────────────────────────────────────────────────────────
create table if not exists public.media (
  id uuid primary key default extensions.gen_random_uuid(),
  bucket text not null default 'media',
  path text not null,
  mime text,
  width int, height int,
  alt_fr text, alt_en text,
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create unique index if not exists media_bucket_path_key on public.media(bucket, path);
alter table public.media enable row level security;

-- ─── partners ───────────────────────────────────────────────────────────────
create table if not exists public.partners (
  id uuid primary key default extensions.gen_random_uuid(),
  name text not null,
  logo_media_id uuid references public.media(id) on delete set null,
  url text,
  order_index int not null default 0,
  status public.publish_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.partners enable row level security;

-- ─── services ───────────────────────────────────────────────────────────────
create table if not exists public.services (
  id uuid primary key default extensions.gen_random_uuid(),
  slug text not null unique,
  title_fr text not null, title_en text,
  summary_fr text, summary_en text,
  body_fr text, body_en text,
  hero_media_id uuid references public.media(id) on delete set null,
  intake_schema jsonb,
  order_index int not null default 0,
  status public.publish_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists touch_services on public.services;
create trigger touch_services before update on public.services
  for each row execute function public.tg_touch_updated_at();
alter table public.services enable row level security;

-- ─── service_intakes ────────────────────────────────────────────────────────
create table if not exists public.service_intakes (
  id uuid primary key default extensions.gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  service_id uuid not null references public.services(id) on delete restrict,
  status public.intake_status not null default 'new',
  payload jsonb not null default '{}'::jsonb,
  assigned_staff_id uuid references public.profiles(id) on delete set null,
  case_notes jsonb not null default '[]'::jsonb,
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists service_intakes_profile_idx on public.service_intakes(profile_id);
create index if not exists service_intakes_status_idx on public.service_intakes(status);
drop trigger if exists touch_service_intakes on public.service_intakes;
create trigger touch_service_intakes before update on public.service_intakes
  for each row execute function public.tg_touch_updated_at();
alter table public.service_intakes enable row level security;

-- ─── events ─────────────────────────────────────────────────────────────────
create table if not exists public.events (
  id uuid primary key default extensions.gen_random_uuid(),
  slug text not null unique,
  title_fr text not null, title_en text,
  description_fr text, description_en text,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  location jsonb,
  capacity int,
  hero_media_id uuid references public.media(id) on delete set null,
  status public.publish_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at >= starts_at)
);
create index if not exists events_starts_at_idx on public.events(starts_at);
drop trigger if exists touch_events on public.events;
create trigger touch_events before update on public.events
  for each row execute function public.tg_touch_updated_at();
alter table public.events enable row level security;

-- ─── event_registrations ────────────────────────────────────────────────────
create table if not exists public.event_registrations (
  id uuid primary key default extensions.gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  profile_id uuid references public.profiles(id) on delete set null,
  guest_email text,
  guest_name text,
  status text not null default 'confirmed',
  created_at timestamptz not null default now(),
  check (profile_id is not null or guest_email is not null)
);
create index if not exists event_reg_event_idx on public.event_registrations(event_id);
alter table public.event_registrations enable row level security;

-- ─── post_categories, posts ─────────────────────────────────────────────────
create table if not exists public.post_categories (
  id uuid primary key default extensions.gen_random_uuid(),
  slug text not null unique,
  name_fr text not null, name_en text
);
alter table public.post_categories enable row level security;

create table if not exists public.posts (
  id uuid primary key default extensions.gen_random_uuid(),
  slug text not null,
  locale public.locale_code not null default 'fr',
  title text not null,
  excerpt text,
  body_mdx text,
  hero_media_id uuid references public.media(id) on delete set null,
  author_profile_id uuid references public.profiles(id) on delete set null,
  category_id uuid references public.post_categories(id) on delete set null,
  status public.publish_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (locale, slug)
);
create index if not exists posts_published_idx on public.posts(published_at desc) where status='published';
drop trigger if exists touch_posts on public.posts;
create trigger touch_posts before update on public.posts
  for each row execute function public.tg_touch_updated_at();
alter table public.posts enable row level security;

-- ─── campaigns, donations, tax_receipts ─────────────────────────────────────
create table if not exists public.campaigns (
  id uuid primary key default extensions.gen_random_uuid(),
  slug text not null unique,
  title_fr text not null, title_en text,
  story_mdx_fr text, story_mdx_en text,
  goal_cents int,
  raised_cents int not null default 0,
  hero_media_id uuid references public.media(id) on delete set null,
  status public.publish_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists touch_campaigns on public.campaigns;
create trigger touch_campaigns before update on public.campaigns
  for each row execute function public.tg_touch_updated_at();
alter table public.campaigns enable row level security;

create table if not exists public.donations (
  id uuid primary key default extensions.gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  campaign_id uuid references public.campaigns(id) on delete set null,
  stripe_payment_intent_id text unique,
  stripe_customer_id text,
  amount_cents int not null check (amount_cents > 0),
  currency char(3) not null default 'CAD',
  frequency public.donation_freq not null default 'one_time',
  in_honour_of text,
  message text,
  anonymous boolean not null default false,
  status public.donation_status not null default 'pending',
  created_at timestamptz not null default now()
);
create index if not exists donations_profile_idx on public.donations(profile_id);
create index if not exists donations_campaign_idx on public.donations(campaign_id);
alter table public.donations enable row level security;

create table if not exists public.tax_receipts (
  id uuid primary key default extensions.gen_random_uuid(),
  donation_id uuid not null unique references public.donations(id) on delete restrict,
  receipt_number text not null unique,
  issued_at timestamptz not null default now(),
  pdf_storage_path text not null,
  total_cents int not null,
  address_snapshot jsonb not null
);
alter table public.tax_receipts enable row level security;

-- ─── pages (CMS marketing pages) ────────────────────────────────────────────
create table if not exists public.pages (
  id uuid primary key default extensions.gen_random_uuid(),
  slug text not null,
  locale public.locale_code not null default 'fr',
  title text not null,
  blocks jsonb not null default '[]'::jsonb,
  seo jsonb not null default '{}'::jsonb,
  status public.publish_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (locale, slug)
);
drop trigger if exists touch_pages on public.pages;
create trigger touch_pages before update on public.pages
  for each row execute function public.tg_touch_updated_at();
alter table public.pages enable row level security;

-- ─── newsletter ─────────────────────────────────────────────────────────────
create table if not exists public.newsletter_subscribers (
  id uuid primary key default extensions.gen_random_uuid(),
  email extensions.citext,
  locale public.locale_code not null default 'fr',
  source text,
  confirmed_at timestamptz,
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.newsletter_subscribers enable row level security;

-- ─── audit_log ──────────────────────────────────────────────────────────────
create table if not exists public.audit_log (
  id bigint generated by default as identity primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  diff jsonb,
  at timestamptz not null default now()
);
create index if not exists audit_actor_idx on public.audit_log(actor_id);
create index if not exists audit_entity_idx on public.audit_log(entity_type, entity_id);
alter table public.audit_log enable row level security;

-- ╔═══════════════════════════════════════════════════════════════════════════╗
-- ║  RLS policies (plan §5.4)                                                  ║
-- ╚═══════════════════════════════════════════════════════════════════════════╝

-- profiles
drop policy if exists "profiles read own" on public.profiles;
create policy "profiles read own" on public.profiles for select
  using (auth.uid() = id or public.is_staff(auth.uid()));
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles for update
  using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists "profiles admin write" on public.profiles;
create policy "profiles admin write" on public.profiles for all
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- members
drop policy if exists "members read own" on public.members;
create policy "members read own" on public.members for select
  using (profile_id = auth.uid() or public.is_staff(auth.uid()));
drop policy if exists "members staff write" on public.members;
create policy "members staff write" on public.members for all
  using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));

-- volunteers
drop policy if exists "volunteers read own" on public.volunteers;
create policy "volunteers read own" on public.volunteers for select
  using (profile_id = auth.uid() or public.is_staff(auth.uid()));
drop policy if exists "volunteers write own" on public.volunteers;
create policy "volunteers write own" on public.volunteers for insert
  with check (profile_id = auth.uid());
drop policy if exists "volunteers update own" on public.volunteers;
create policy "volunteers update own" on public.volunteers for update
  using (profile_id = auth.uid() or public.is_staff(auth.uid()))
  with check (profile_id = auth.uid() or public.is_staff(auth.uid()));

-- public-read tables: services, events, posts, pages, campaigns, partners, post_categories
do $$
declare t text;
begin
  foreach t in array array['services','events','posts','pages','campaigns','partners','post_categories'] loop
    execute format('drop policy if exists "%1$s public read" on public.%1$s', t);
    execute format(
      'create policy "%1$s public read" on public.%1$s for select using (%2$s)',
      t,
      case when t = 'post_categories' then 'true' else 'status = ''published'' or public.is_staff(auth.uid())' end
    );
    execute format('drop policy if exists "%1$s staff write" on public.%1$s', t);
    execute format(
      'create policy "%1$s staff write" on public.%1$s for all using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()))',
      t
    );
  end loop;
end $$;

-- media: anyone can read rows (storage ACL controls file access); staff writes
drop policy if exists "media public read" on public.media;
create policy "media public read" on public.media for select using (true);
drop policy if exists "media staff write" on public.media;
create policy "media staff write" on public.media for all
  using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));

-- service_intakes
drop policy if exists "intakes read own" on public.service_intakes;
create policy "intakes read own" on public.service_intakes for select
  using (profile_id = auth.uid() or assigned_staff_id = auth.uid() or public.is_staff(auth.uid()));
drop policy if exists "intakes insert own" on public.service_intakes;
create policy "intakes insert own" on public.service_intakes for insert
  with check (profile_id = auth.uid());
drop policy if exists "intakes staff update" on public.service_intakes;
create policy "intakes staff update" on public.service_intakes for update
  using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));

-- event_registrations
drop policy if exists "event_reg read own" on public.event_registrations;
create policy "event_reg read own" on public.event_registrations for select
  using (profile_id = auth.uid() or public.is_staff(auth.uid()));
drop policy if exists "event_reg insert" on public.event_registrations;
create policy "event_reg insert" on public.event_registrations for insert
  with check (profile_id = auth.uid() or profile_id is null);
drop policy if exists "event_reg staff update" on public.event_registrations;
create policy "event_reg staff update" on public.event_registrations for update
  using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));

-- donations: owner reads; webhook (service role) inserts; no deletes
drop policy if exists "donations read own" on public.donations;
create policy "donations read own" on public.donations for select
  using (profile_id = auth.uid() or public.is_staff(auth.uid()));
revoke delete on public.donations from authenticated, anon;

-- tax_receipts: owner reads via donations; no update/delete
drop policy if exists "receipts read own" on public.tax_receipts;
create policy "receipts read own" on public.tax_receipts for select
  using (
    exists (select 1 from public.donations d where d.id = tax_receipts.donation_id and d.profile_id = auth.uid())
    or public.is_staff(auth.uid())
  );
revoke delete, update on public.tax_receipts from authenticated, anon;

-- newsletter: anyone can insert; staff reads/updates
drop policy if exists "newsletter insert" on public.newsletter_subscribers;
create policy "newsletter insert" on public.newsletter_subscribers for insert
  with check (true);
drop policy if exists "newsletter staff read" on public.newsletter_subscribers;
create policy "newsletter staff read" on public.newsletter_subscribers for select
  using (public.is_staff(auth.uid()));
drop policy if exists "newsletter staff update" on public.newsletter_subscribers;
create policy "newsletter staff update" on public.newsletter_subscribers for update
  using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));

-- audit_log: insert only via security-definer triggers; admin reads
drop policy if exists "audit admin read" on public.audit_log;
create policy "audit admin read" on public.audit_log for select
  using (public.is_admin(auth.uid()));
revoke insert, update, delete on public.audit_log from authenticated, anon;

-- Grants (RLS enforces row visibility; these grants permit the operation class)
grant usage on schema public to anon, authenticated;
grant select on public.services, public.events, public.posts, public.pages,
  public.campaigns, public.partners, public.post_categories, public.media
  to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update on public.members, public.volunteers, public.service_intakes,
  public.event_registrations to authenticated;
grant select on public.donations, public.tax_receipts to authenticated;
grant insert on public.newsletter_subscribers to anon, authenticated;
