-- The exclusion constraint serializes conflicting writes even from concurrent
-- transactions. Half-open intervals allow adjacent shifts for the same volunteer.
create extension if not exists btree_gist with schema extensions;
create table public.volunteer_shifts (
  id uuid primary key default extensions.gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete restrict,
  title text not null check (char_length(title) between 1 and 120 and title ~ '[^[:space:]]'),
  location text not null check (char_length(location) between 1 and 160 and location ~ '[^[:space:]]'),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'scheduled' check (status in ('scheduled','cancelled','attended','absent')),
  minutes integer not null default 0,
  updated_at timestamptz not null default now(),
  check (isfinite(starts_at) and isfinite(ends_at)
    and date_trunc('minute', starts_at, 'UTC') = starts_at
    and date_trunc('minute', ends_at, 'UTC') = ends_at
    and ends_at - starts_at between interval '1 minute' and interval '1440 minutes'),
  check (case when status='attended'
    then minutes between 1 and extract(epoch from ends_at - starts_at)/60
    else minutes=0 end),
  constraint volunteer_shift_no_overlap exclude using gist
    (profile_id extensions.gist_uuid_ops with =, tstzrange(starts_at,ends_at,'[)') with &&)
    where (status <> 'cancelled')
);
create index volunteer_shift_schedule on public.volunteer_shifts (profile_id, starts_at);
alter table public.volunteer_shifts enable row level security;
revoke all on public.volunteer_shifts from public,anon,authenticated,service_role;
grant select, insert(profile_id,title,location,starts_at,ends_at),
  update(profile_id,title,location,starts_at,ends_at,status,minutes)
  on public.volunteer_shifts to authenticated;
create policy "Shift owner and staff read" on public.volunteer_shifts for select to authenticated
  using (profile_id=auth.uid() or public.is_staff(auth.uid()));
create policy "Staff schedule others" on public.volunteer_shifts for insert to authenticated
  with check (profile_id<>auth.uid() and public.is_staff(auth.uid()) and status='scheduled' and minutes=0);
create policy "Staff edit others" on public.volunteer_shifts for update to authenticated
  using (profile_id<>auth.uid() and public.is_staff(auth.uid()))
  with check (profile_id<>auth.uid() and public.is_staff(auth.uid()));

create function public.validate_volunteer_shift() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if not public.is_staff(auth.uid()) or new.profile_id=auth.uid() then
    raise insufficient_privilege;
  end if;
  if tg_op='INSERT' then
    if new.status<>'scheduled' or new.minutes<>0 then
      raise check_violation using message='Create scheduled shifts before recording attendance';
    end if;
  else
    if old.profile_id=auth.uid() then raise insufficient_privilege; end if;
    if (old.status<>'scheduled' or new.status<>'scheduled')
      and (old.profile_id,old.title,old.location,old.starts_at,old.ends_at) is distinct from
          (new.profile_id,new.title,new.location,new.starts_at,new.ends_at) then
      raise check_violation using message='Schedule edits require a scheduled shift';
    end if;
  end if;
  if new.status='scheduled' then
    perform 1 from public.volunteers where profile_id=new.profile_id and status='approved' for share;
    if not found then raise check_violation using message='Approved volunteer required'; end if;
  end if;
  if new.status in ('attended','absent') and new.ends_at>clock_timestamp() then
    raise check_violation using message='Shift has not ended';
  end if;
  return new;
end $$;
revoke all on function public.validate_volunteer_shift() from public,anon,authenticated,service_role;
create trigger validate_volunteer_shift before insert or update on public.volunteer_shifts
  for each row execute function public.validate_volunteer_shift();
create trigger touch_volunteer_shift before update on public.volunteer_shifts
  for each row execute function public.tg_touch_updated_at();

create function public.audit_volunteer_shift() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  insert into public.audit_log(actor_id,action,entity_type,entity_id,diff)
    values(auth.uid(),lower(tg_op),'volunteer_shifts',new.id,
      jsonb_build_object('status',new.status,'previous_status',old.status,
        'minutes',new.minutes,'previous_minutes',old.minutes));
  return new;
end $$;
revoke all on function public.audit_volunteer_shift() from public,anon,authenticated,service_role;
create trigger audit_volunteer_shift after insert or update on public.volunteer_shifts
  for each row execute function public.audit_volunteer_shift();

create function public.my_volunteer_minutes() returns bigint
language sql stable security invoker set search_path='' as $$
  select coalesce(sum(minutes),0) from public.volunteer_shifts
  where profile_id=auth.uid() and status='attended';
$$;
revoke all on function public.my_volunteer_minutes() from public,anon,service_role;
grant execute on function public.my_volunteer_minutes() to authenticated;
