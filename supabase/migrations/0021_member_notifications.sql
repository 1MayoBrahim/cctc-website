-- Private inbox. Keep only a type and a reference, never a copy of a message,
-- address, review notes, attendance minutes or another user's profile ID.
create table public.member_notifications (
  id uuid primary key default extensions.gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('membership_active','membership_rejected',
    'volunteer_approved','volunteer_rejected','shift_assigned','shift_changed',
    'shift_cancelled','event_confirmed','event_cancelled')),
  created_at timestamptz not null default clock_timestamp(),
  read_at timestamptz,
  starts_at timestamptz,
  source_id uuid not null
);
create index member_notifications_inbox on public.member_notifications(profile_id,created_at desc,id desc);
alter table public.member_notifications enable row level security;
revoke all on public.member_notifications from public,anon,authenticated,service_role;
grant select on public.member_notifications to authenticated;
create policy "Private inbox" on public.member_notifications for select to authenticated
  using (profile_id=auth.uid());

create function public.read_notification(notification_id uuid)
returns void language sql security definer set search_path='' as $$
  update public.member_notifications set read_at=clock_timestamp()
    where id=notification_id and profile_id=auth.uid() and read_at is null;
$$;
revoke all on function public.read_notification(uuid) from public,anon,service_role;
grant execute on function public.read_notification(uuid) to authenticated;

create function public.notify_member_status() returns trigger
language plpgsql security definer set search_path='' as $$
declare
  category text;
  scheduled_time timestamptz;
begin
  if new.profile_id is null or (tg_op='UPDATE' and new.status is not distinct from old.status)
    then return new; end if;
  if tg_table_name='members' and new.status in ('active','rejected') then
    category := 'membership_' || new.status;
  elsif tg_table_name='volunteers' and new.status in ('approved','rejected') then
    category := 'volunteer_' || new.status;
  elsif tg_table_name='event_registrations' and new.status in ('confirmed','cancelled') then
    category := 'event_' || new.status;
    select starts_at into scheduled_time from public.events where id=new.event_id;
  else
    return new;
  end if;
  insert into public.member_notifications(profile_id,kind,starts_at,source_id)
    values(new.profile_id,category,scheduled_time,new.id);
  return new;
end $$;
revoke all on function public.notify_member_status() from public,anon,authenticated,service_role;
create trigger notify_membership after insert or update of status on public.members
  for each row execute function public.notify_member_status();
create trigger notify_volunteer after insert or update of status on public.volunteers
  for each row execute function public.notify_member_status();
create trigger notify_registration after insert or update of status on public.event_registrations
  for each row execute function public.notify_member_status();

create function public.notify_shift() returns trigger
language plpgsql security definer set search_path='' as $$
declare
  category text;
begin
  if tg_op='INSERT' then
    category := 'shift_assigned';
  elsif old.profile_id <> new.profile_id then
    -- The former assignee receives only their own original schedule.
    insert into public.member_notifications(profile_id,kind,starts_at,source_id)
      values(old.profile_id,'shift_cancelled',old.starts_at,old.id);
    category := 'shift_assigned';
  elsif (old.title,old.location,old.starts_at,old.ends_at,old.status,old.minutes)
    is not distinct from (new.title,new.location,new.starts_at,new.ends_at,new.status,new.minutes) then
    return new;
  elsif new.status='cancelled' then
    category := 'shift_cancelled';
  elsif old.status='cancelled' and new.status='scheduled' then
    category := 'shift_assigned';
  else
    category := 'shift_changed';
  end if;
  insert into public.member_notifications(profile_id,kind,starts_at,source_id)
    values(new.profile_id,category,new.starts_at,new.id);
  return new;
end $$;
revoke all on function public.notify_shift() from public,anon,authenticated,service_role;
create trigger notify_shift after insert or update on public.volunteer_shifts
  for each row execute function public.notify_shift();
