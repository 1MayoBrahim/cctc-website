begin;
insert into auth.users(id,email,email_confirmed_at) values
 ('00000000-0000-4000-8000-000000000011','volunteer@example.invalid',now()),
 ('00000000-0000-4000-8000-000000000012','staff@example.invalid',now());
update public.profiles set role='staff' where id='00000000-0000-4000-8000-000000000012';
insert into public.volunteers(id,profile_id,background_check_at)
 select id,id,now() from public.profiles where id in
 ('00000000-0000-4000-8000-000000000011','00000000-0000-4000-8000-000000000012');
set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000011';
do $$ begin
  perform public.review_volunteer('00000000-0000-4000-8000-000000000012','approved',null);
  raise exception 'Non-staff review allowed';
exception when insufficient_privilege then null;
end $$;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000012';
do $$
declare applicant uuid := '00000000-0000-4000-8000-000000000011';
begin
  begin
    perform public.review_volunteer(auth.uid(),'approved',null);
    raise exception 'Self approval';
  exception when no_data_found then null; end;
  begin
    perform public.review_volunteer(applicant,'invalid',null);
    raise exception 'Invalid decision';
  exception when invalid_parameter_value then null; end;
  perform public.review_volunteer(applicant,'approved',null);
  begin
    perform public.review_volunteer(applicant,'rejected',null);
    raise exception 'Overwrote existing decision';
  exception when no_data_found then null; end;
  if not exists(select from public.volunteers where id=applicant and status='approved'
    and background_check_at=now()) then raise exception 'Unexpected review result'; end if;
end $$;
reset role;
do $$ begin
  if (select count(*) from public.audit_log where action='status_change'
    and entity_type='volunteers' and actor_id='00000000-0000-4000-8000-000000000012'
    and entity_id='00000000-0000-4000-8000-000000000011'
    and diff='{"before":"pending","after":"approved"}'::jsonb) <> 1
    then raise exception 'Missing audit record'; end if;
end $$;
rollback;
