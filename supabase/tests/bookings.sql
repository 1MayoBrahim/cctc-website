begin;
insert into auth.users(id,email,email_confirmed_at) values
  ('00000000-0000-4000-8000-000000000001','first@example.invalid',now()),
  ('00000000-0000-4000-8000-000000000002','second@example.invalid',now()),
  ('00000000-0000-4000-8000-000000000003','third@example.invalid',null);
insert into public.events(slug,title_fr,status,published_at,starts_at,ends_at,capacity)
  select slug,slug,'published',now() + delay,now()+offset_time,now()+interval '2 days',1
  from (values ('open',interval '0',interval '1 day'), ('future',interval '1 hour',interval '1 day'),
    ('past',interval '-1 day',interval '-1 hour')) fixtures(slug,delay,offset_time);
insert into public.services(slug,title_fr,status,published_at)
  values ('open','Open','published',now()), ('future','Future','published',now()+interval '1 hour'),
    ('draft','Draft','draft',now());
set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000003';
do $$
begin
  if has_any_column_privilege('public.service_intakes','INSERT')
    or has_any_column_privilege('public.event_registrations','INSERT')
    or has_function_privilege('anon','public.register_event(text,boolean)','EXECUTE')
    or has_function_privilege('anon','public.request_service(text,boolean)','EXECUTE')
    then raise exception 'Unexpected access'; end if;
  begin perform public.register_event('open',true); raise exception 'Unverified';
    exception when insufficient_privilege then null; end;
  begin perform public.request_service('open',true); raise exception 'Unverified';
    exception when insufficient_privilege then null; end;
end $$;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000001';
do $$
begin
  begin perform public.register_event('open',false); raise exception 'Consent';
    exception when invalid_parameter_value then null; end;
  begin perform public.request_service('open',null); raise exception 'Consent';
    exception when invalid_parameter_value then null; end;
  begin perform public.register_event('past',true); raise exception 'Started';
    exception when no_data_found then null; end;
  begin perform public.register_event('future',true); raise exception 'Future event';
    exception when no_data_found then null; end;
  begin perform public.request_service('future',true); raise exception 'Future service';
    exception when no_data_found then null; end;
  begin perform public.request_service('draft',true); raise exception 'Draft service';
    exception when no_data_found then null; end;
  for i in 1..2 loop
    perform public.register_event('open',true);
    perform public.request_service('open',true);
  end loop;
  if (select count(*) from public.event_registrations) <> 1 or
     (select count(id) from public.service_intakes) <> 1 then raise exception 'Duplicate'; end if;
end $$;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000002';
do $$
begin
  if exists (select id from public.service_intakes) then raise exception 'Intake visibility'; end if;
  begin perform public.register_event('open',true); raise check_violation;
    exception when raise_exception then null; end;
end $$;
reset role;
do $$
begin
  if (select count(*) from public.audit_log where action in ('event_registration','service_request')
    and actor_id = '00000000-0000-4000-8000-000000000001' and diff->>'consent' = 'true') <> 2
    then raise exception 'Consent log'; end if;
end $$;
update public.profiles set role='admin' where id='00000000-0000-4000-8000-000000000002';
set local role authenticated;
update public.service_intakes set status='triage' where status='new';
reset role;
do $$ begin
 if not exists (select from public.audit_log where entity_type='service_intakes'
  and actor_id='00000000-0000-4000-8000-000000000002' and diff->>'after'='triage')
 then raise exception 'No review audit'; end if;
end $$;
rollback;
