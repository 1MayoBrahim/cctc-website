-- Bootstrap a fresh, disposable Postgres cluster only.
create role service_role nologin bypassrls;
create role anon;
create role authenticated;
create schema extensions;
grant usage on schema public,extensions to service_role;
create schema auth;
create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
grant usage on schema auth,extensions to authenticated,anon;
create schema storage;
create table storage.buckets(id text primary key, name text unique not null, public boolean default false);
create table storage.objects(id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id), name text not null, unique(bucket_id,name));
alter table storage.objects enable row level security;
grant usage on schema storage to anon,authenticated;
grant select,insert,update,delete on storage.objects to anon,authenticated;
