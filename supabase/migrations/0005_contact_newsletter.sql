-- Public form handlers use service_role server-side. Never grant direct guest writes.
create function public.cctc_valid_email(address text)
returns boolean language sql immutable strict set search_path = '' as $$
  select char_length(address) <= 254
    and char_length(split_part(address, '@', 1)) <= 64
    and address !~ '[[:cntrl:][:space:]]'
    and address ~ '^[A-Za-z0-9_+%''-]+([.][A-Za-z0-9_+%''-]+)*@[A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?([.][A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$';
$$;
revoke all on function public.cctc_valid_email(text) from public, anon;
grant execute on function public.cctc_valid_email(text) to authenticated, service_role;

create table public.contact_requests (
  id uuid primary key default extensions.gen_random_uuid(),
  kind text not null check (kind in ('contact', 'assistance')),
  full_name text not null check (char_length(full_name) between 1 and 120
    and full_name ~ '[^[:space:]]' and full_name !~ '[[:cntrl:]]'),
  email text not null check (public.cctc_valid_email(email)),
  message text not null check (char_length(message) between 1 and 4000 and message ~ '[^[:space:]]'),
  status text not null default 'new' check (status in ('new', 'closed')),
  created_at timestamptz not null default now()
);
alter table public.contact_requests enable row level security;
revoke all on public.contact_requests from public, anon, authenticated, service_role;
grant insert (kind, full_name, email, message) on public.contact_requests to service_role;
grant select, update (status) on public.contact_requests to authenticated;
create policy "contact admin read" on public.contact_requests for select to authenticated
  using (public.is_admin(auth.uid()));
create policy "contact admin status" on public.contact_requests for update to authenticated
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

create index contact_requests_email_time on public.contact_requests (lower(email), created_at);
create function public.tg_contact_limit()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.email := lower(btrim(new.email));
  perform pg_advisory_xact_lock(hashtextextended(new.email, 5));
  if (select count(*) from public.contact_requests
      where lower(email) = new.email and created_at > now() - interval '15 minutes') >= 3 then
    raise exception 'Contact request limit reached';
  end if;
  return new;
end $$;
revoke all on function public.tg_contact_limit() from public, anon, authenticated;
create trigger contact_limit before insert on public.contact_requests
  for each row execute function public.tg_contact_limit();

-- No silent edits to legacy consent records. Resolve conflicts before retrying.
do $$
begin
  if exists (select from public.newsletter_subscribers
             where email is null or not public.cctc_valid_email(email::text))
    or exists (select from public.newsletter_subscribers
               group by lower(email::text) having count(*) > 1) then
    raise exception 'Review invalid or duplicate newsletter addresses before migration';
  end if;
end $$;
alter table public.newsletter_subscribers
  alter column email set not null,
  add constraint subscriber_email_valid check (public.cctc_valid_email(email::text)),
  add column confirmation_digest text unique check (confirmation_digest ~ '^[0-9a-f]{64}$'),
  add column opt_out_digest text unique check (opt_out_digest ~ '^[0-9a-f]{64}$'),
  add column requested_at timestamptz;
create unique index newsletter_normalized_email on public.newsletter_subscribers (lower(email::text));

create index newsletter_request_time on public.newsletter_subscribers (requested_at);

-- Prevent direct confirmation, resetting an opt-out, or reading token hashes.
revoke all on public.newsletter_subscribers from public, anon, authenticated, service_role;
grant select (id,email,locale,source,confirmed_at,unsubscribed_at,created_at),
  update (unsubscribed_at) on public.newsletter_subscribers to authenticated;
alter policy "newsletter staff update" on public.newsletter_subscribers
  using (public.is_staff(auth.uid()) and unsubscribed_at is null)
  with check (public.is_staff(auth.uid()) and unsubscribed_at is not null);

create function public.request_newsletter(subscriber_email text, subscriber_locale text, token_digest text, unsubscribe_digest text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  address text := lower(btrim(subscriber_email));
begin
  if public.cctc_valid_email(address) is not true
    or subscriber_locale is null or subscriber_locale not in ('fr','en')
    or unsubscribe_digest is null or unsubscribe_digest !~ '^[0-9a-f]{64}$'
    or unsubscribe_digest = token_digest
    or token_digest is null or token_digest !~ '^[0-9a-f]{64}$' then
    raise invalid_parameter_value using message = 'Invalid newsletter request';
  end if;

  -- Bound outbound mail across addresses, even under parallel submissions.
  -- Each address can be mailed at most three times per 15 min window.
  perform pg_advisory_xact_lock(5005, 1);
  if (select count(*) from public.newsletter_subscribers
      where requested_at > now() - interval '15 minutes') >= 30 then
    return false;
  end if;
  -- The unique index serializes concurrent requests for the same address.
  insert into public.newsletter_subscribers as s
    (email, locale, source, confirmation_digest, opt_out_digest, requested_at)
    values (address, subscriber_locale::public.locale_code, 'website', token_digest, unsubscribe_digest, now())
    on conflict (lower(email::text)) do update
      set confirmation_digest = excluded.confirmation_digest, opt_out_digest = excluded.opt_out_digest,
          requested_at = excluded.requested_at, locale = excluded.locale
      where s.confirmed_at is null and s.unsubscribed_at is null
        and (s.requested_at is null or s.requested_at <= now() - interval '5 minutes');
  return found;
end $$;

create function public.confirm_newsletter(token_digest text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  update public.newsletter_subscribers set confirmed_at = now(), confirmation_digest = null
    where confirmation_digest = token_digest and requested_at > now() - interval '24 hours'
      and confirmed_at is null and unsubscribed_at is null;
  return found;
end $$;

create function public.unsubscribe_newsletter(token_digest text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  update public.newsletter_subscribers
    set unsubscribed_at = now(), confirmation_digest = null, opt_out_digest = null
    where opt_out_digest = token_digest and unsubscribed_at is null;
  return found;
end $$;

revoke all on function public.request_newsletter(text,text,text,text), public.confirm_newsletter(text), public.unsubscribe_newsletter(text)
  from public, anon, authenticated;
grant execute on function public.request_newsletter(text,text,text,text), public.confirm_newsletter(text), public.unsubscribe_newsletter(text)
  to service_role;
