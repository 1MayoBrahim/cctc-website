-- Roster for /qui-sommes-nous/conseil-administration. Managed in Studio.
-- Photos live in studio_media; board_members stores only a reference.

create table if not exists public.board_members (
  id uuid primary key default extensions.gen_random_uuid(),
  full_name text not null,
  pronouns text,
  role_fr text not null,
  role_en text not null,
  bio_fr text not null,
  bio_en text not null,
  photo_id uuid references public.studio_media(id) on delete set null,
  email text,
  order_index int not null default 0,
  status public.publish_status not null default 'draft',
  published_at timestamptz,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
alter table public.board_members enable row level security;

drop policy if exists "board_members public read" on public.board_members;
create policy "board_members public read" on public.board_members for select
  using (
    (status = 'published' and (published_at is null or published_at <= now()))
    or public.is_staff(auth.uid())
  );
drop policy if exists "board_members staff write" on public.board_members;
create policy "board_members staff write" on public.board_members for all
  using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));

grant select on public.board_members to anon, authenticated;
revoke insert, update, delete, truncate on public.board_members from public, anon, authenticated;
grant insert(full_name, pronouns, role_fr, role_en, bio_fr, bio_en, photo_id, email, order_index, status),
      update(full_name, pronouns, role_fr, role_en, bio_fr, bio_en, photo_id, email, order_index, status)
  on public.board_members to authenticated;

create index if not exists board_members_order on public.board_members(order_index, full_name);
create index if not exists board_members_photo on public.board_members(photo_id)
  where photo_id is not null;

create or replace function public.prepare_board_member() returns trigger
language plpgsql set search_path = '' as $$
begin
  if char_length(new.full_name) not between 1 and 160
     or new.full_name !~ '[^[:space:]]' or new.full_name ~ '[[:cntrl:]]'
     or char_length(new.role_fr) not between 1 and 160
     or new.role_fr !~ '[^[:space:]]' or new.role_fr ~ '[[:cntrl:]]'
     or char_length(new.role_en) not between 1 and 160
     or new.role_en !~ '[^[:space:]]' or new.role_en ~ '[[:cntrl:]]'
     or char_length(new.bio_fr) not between 1 and 2000
     or new.bio_fr !~ '[^[:space:]]'
     or char_length(new.bio_en) not between 1 and 2000
     or new.bio_en !~ '[^[:space:]]'
     or (new.pronouns is not null
         and (char_length(new.pronouns) > 60 or new.pronouns ~ '[[:cntrl:]]'))
     or (new.email is not null
         and (char_length(new.email) > 320
              or new.email !~* '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
              or new.email ~ '[[:cntrl:]]'))
  then
    raise check_violation using message = 'Invalid board member fields';
  end if;
  if new.status = 'published' and (tg_op = 'INSERT' or old.status <> 'published') then
    new.published_at := now();
  elsif new.status <> 'published' then
    new.published_at := null;
  end if;
  new.updated_at := clock_timestamp();
  return new;
end $$;
revoke all on function public.prepare_board_member() from public, anon, authenticated;
drop trigger if exists prepare_board_member on public.board_members;
create trigger prepare_board_member before insert or update on public.board_members
  for each row execute function public.prepare_board_member();

create or replace function public.check_board_member_image() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if new.photo_id is not null
     and (tg_op = 'INSERT' or new.photo_id is distinct from old.photo_id)
     and not exists(
       select from public.studio_media where id = new.photo_id and published
     )
  then
    raise check_violation using message = 'Choose a published image';
  end if;
  return new;
end $$;
revoke all on function public.check_board_member_image() from public, anon, authenticated;
drop trigger if exists check_board_member_image on public.board_members;
create trigger check_board_member_image before insert or update of photo_id on public.board_members
  for each row execute function public.check_board_member_image();

create or replace function public.audit_board_member() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.audit_log(actor_id, action, entity_type, entity_id, diff)
    values(auth.uid(), lower(tg_op), 'board_members', new.id, jsonb_build_object(
      'status', new.status,
      'previous_status', case when tg_op = 'UPDATE' then old.status else null end));
  return new;
end $$;
revoke all on function public.audit_board_member() from public, anon, authenticated;
drop trigger if exists audit_board_member on public.board_members;
create trigger audit_board_member after insert or update on public.board_members
  for each row execute function public.audit_board_member();
