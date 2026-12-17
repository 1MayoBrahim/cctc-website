begin;
insert into auth.users(id) values ('00000000-0000-4000-8000-000000000081'),('00000000-0000-4000-8000-000000000082');
update public.profiles set role='staff' where id='00000000-0000-4000-8000-000000000082';
insert into public.volunteers(profile_id,status) values('00000000-0000-4000-8000-000000000081','approved');
insert into public.events(slug,title_fr,status,published_at,starts_at,ends_at)
 select slug,slug,'published',now(),now()+hours*interval '1 hour',now()+interval '27 hours'
 from (values ('today',24),('late',25),('started',0),('hidden',3),('cancelled',2)) fixtures(slug,hours);
insert into public.event_registrations(event_id,profile_id,status)
 select id,'00000000-0000-4000-8000-000000000081',case when slug='cancelled' then 'cancelled' else 'confirmed' end
 from public.events;
update public.events set status='draft' where slug='hidden';
set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000082';
insert into public.volunteer_shifts(profile_id,title,location,starts_at,ends_at)
 values ('00000000-0000-4000-8000-000000000081','Desk','Hall',date_trunc('minute',now())+interval '1 hour',date_trunc('minute',now())+interval '2 hours');
do $$ begin
 if exists(select from public.my_upcoming_reminders()) or has_function_privilege('anon','public.my_upcoming_reminders()','execute')
 then raise exception 'Reminder disclosure'; end if;
end $$;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000081';
do $$ begin
 if (select array_agg(title_fr order by starts_at) from public.my_upcoming_reminders()) is distinct from array['Desk','today']
 then raise exception 'Unexpected reminder list'; end if;
end $$;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000082';
update public.volunteer_shifts set status='cancelled';
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000081';
do $$ begin
 if exists(select from public.my_upcoming_reminders() where kind='shift') then raise exception 'Cancelled reminder'; end if;
end $$;
rollback;
