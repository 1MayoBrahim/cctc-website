begin;
insert into auth.users(id,email,email_confirmed_at)
values ('00000000-0000-4000-8000-000000000001','applicant@example.invalid',now()),
       ('00000000-0000-4000-8000-000000000002','unverified@example.invalid',null);
set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000002';
do $$ begin
  perform public.apply_to_volunteer(array['events'],'weekend',true);
  raise exception 'Unconfirmed email accepted';
exception when insufficient_privilege then null; end $$;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000001';
do $$ begin
  begin
    perform public.apply_to_volunteer(array['events'],'weekend',false);
    raise exception 'Consent missing';
  exception when invalid_parameter_value then null; end;
  begin
    perform public.apply_to_volunteer(array['events','events'],'weekend',true);
    raise exception 'Repeated activity accepted';
  exception when invalid_parameter_value then null; end;
  perform public.apply_to_volunteer(array['events'],'weekend',true);
  perform public.apply_to_volunteer(array['welcome'],'weekday',true);
  if not exists(select from public.volunteers where profile_id=auth.uid()
    and skills=array['events'] and status='pending' and availability->>'period'='weekend')
    then raise exception 'Application not preserved'; end if;
end $$;
reset role;
do $$ begin
 if (select count(*) from public.audit_log where action='volunteer_application') <> 1
   then raise exception 'Volunteer consent audit missing'; end if;
end $$;
rollback;
