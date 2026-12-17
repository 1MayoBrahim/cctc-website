begin;
set local timezone='UTC';
insert into auth.users(id) values
 ('00000000-0000-4000-8000-000000000091'),('00000000-0000-4000-8000-000000000092'),
 ('00000000-0000-4000-8000-000000000093');
update public.profiles set role='admin' where id='00000000-0000-4000-8000-000000000091';
insert into public.members(profile_id,status,membership_year)
 values('00000000-0000-4000-8000-000000000092','pending',2026);
insert into public.volunteers(profile_id) values
 ('00000000-0000-4000-8000-000000000092'),('00000000-0000-4000-8000-000000000093');
do $$ begin
 if exists(select from public.member_notifications) then raise exception 'Pending notification'; end if;
end $$;
update public.members set status='rejected' where profile_id='00000000-0000-4000-8000-000000000092';
update public.members set status='active' where profile_id='00000000-0000-4000-8000-000000000092';
update public.members set status=status;
update public.volunteers set status='rejected' where profile_id='00000000-0000-4000-8000-000000000092';
update public.volunteers set status='approved' where profile_id in
 ('00000000-0000-4000-8000-000000000092','00000000-0000-4000-8000-000000000093');

insert into public.events(id,slug,title_fr,starts_at,ends_at)
 values('00000000-0000-4000-8000-000000000094','notify','Test','2100-01-03','2100-01-04');
insert into public.event_registrations(id,event_id,profile_id)
 values('00000000-0000-4000-8000-000000000095','00000000-0000-4000-8000-000000000094',
   '00000000-0000-4000-8000-000000000092');
insert into public.event_registrations(event_id,guest_email)
 values('00000000-0000-4000-8000-000000000094','guest@example.invalid');
update public.event_registrations set status='cancelled' where event_id='00000000-0000-4000-8000-000000000094';

set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000091';
insert into public.volunteer_shifts(profile_id,title,location,starts_at,ends_at)
 values('00000000-0000-4000-8000-000000000092','Test','Test','2100-01-01','2100-01-01 01:00');
update public.volunteer_shifts set title='New title' where title='Test';
update public.volunteer_shifts set title=title;
update public.volunteer_shifts set profile_id='00000000-0000-4000-8000-000000000093',
 starts_at='2100-01-02',ends_at='2100-01-02 01:00' where title='New title';
update public.volunteer_shifts set status='cancelled' where title='New title';

do $$ begin
 if exists(select from public.member_notifications)
  or has_any_column_privilege('anon','public.member_notifications','SELECT')
  or has_any_column_privilege('public.member_notifications','INSERT')
  or has_any_column_privilege('public.member_notifications','UPDATE')
  or has_table_privilege('public.member_notifications','DELETE')
  or has_function_privilege('anon','public.read_notification(uuid)','EXECUTE')
 then raise exception 'Excess inbox access'; end if;
end $$;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000092';
do $$
declare
  target uuid;
  marked timestamptz;
begin
 if (select count(*) from public.member_notifications)<>9
   or (select count(distinct kind) from public.member_notifications)<>9
   or exists(select from public.member_notifications where profile_id<>auth.uid())
   or exists(select from public.member_notifications where kind like 'shift%'
     and starts_at is distinct from '2100-01-01'::timestamptz)
   or exists(select from public.member_notifications where kind like 'event%'
     and (starts_at is distinct from '2100-01-03'::timestamptz
       or source_id<>'00000000-0000-4000-8000-000000000095'))
 then raise exception 'Incorrect first inbox'; end if;
 select id into strict target from public.member_notifications where kind='shift_cancelled';
 perform public.read_notification(target);
 select read_at into strict marked from public.member_notifications where id=target;
 perform public.read_notification(target);
 if marked is null or (select read_at from public.member_notifications where id=target)<>marked
   or (select count(read_at) from public.member_notifications)<>1 then raise exception 'Read marker'; end if;
end $$;
reset role;
select set_config('test.other_id',(select id::text from public.member_notifications
 where kind='event_confirmed'),true);
set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000093';
select public.read_notification(current_setting('test.other_id')::uuid);
do $$ begin
 if (select count(*) from public.member_notifications)<>3
   or (select count(*) from public.member_notifications where kind in ('shift_assigned','shift_cancelled')
      and starts_at='2100-01-02')<>2
 then raise exception 'Incorrect second inbox'; end if;
end $$;
reset role;
do $$ begin
 if (select count(read_at) from public.member_notifications)<>1 then raise exception 'Cross-account read marker'; end if;
end $$;
rollback;
