begin;
insert into auth.users(id) values
 ('00000000-0000-4000-8000-000000000091'),('00000000-0000-4000-8000-000000000092');
insert into public.volunteers(id,profile_id) values
 ('00000000-0000-4000-8000-000000000093','00000000-0000-4000-8000-000000000091'),
 ('00000000-0000-4000-8000-000000000094','00000000-0000-4000-8000-000000000092');
insert into public.audit_log(entity_id,entity_type,action,diff,at)
  select '00000000-0000-4000-8000-000000000093','volunteers','status_change',
    jsonb_build_object('after',case when i%2=0 then 'pending' else 'rejected' end),
    now()-i*interval '1 minute'
  from generate_series(1,22) as series(i);
update public.volunteers set status='approved' where id='00000000-0000-4000-8000-000000000093';
update public.volunteers set status='rejected' where id='00000000-0000-4000-8000-000000000094';
insert into public.audit_log(entity_id,entity_type,action,diff) values
 ('00000000-0000-4000-8000-000000000093','volunteers','status_change','{"after":"private"}'),
 ('00000000-0000-4000-8000-000000000093','members','status_change','{"after":"rejected"}'),
 ('00000000-0000-4000-8000-000000000093','volunteers','volunteer_application','{"after":"pending"}');

set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000091';
do $$ begin
  if has_function_privilege('anon','public.my_volunteer_history()','EXECUTE')
     or has_function_privilege('service_role','public.my_volunteer_history()','EXECUTE')
    then raise exception 'Unexpected grant'; end if;
  if (select count(*) from public.my_volunteer_history())<>20
    or exists (select from public.my_volunteer_history() with ordinality h
      where h.changed_at <> now() - (h.ordinality - 1)*interval '1 minute'
      or h.status <> case when h.ordinality=1 then 'approved'
        when h.ordinality%2=0 then 'rejected' else 'pending' end)
    then raise exception 'History scope or ordering'; end if;
  if exists(select id from public.audit_log) then raise exception 'Audit rows exposed'; end if;
end $$;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000092';
do $$ begin
  if (select count(*) from public.my_volunteer_history())<>1
    or not exists(select from public.my_volunteer_history() where status='rejected')
    then raise exception 'Other volunteer history'; end if;
end $$;
rollback;
