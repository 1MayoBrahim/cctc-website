-- Run with psql -v ON_ERROR_STOP=1 against a disposable local Supabase database.
begin;
insert into auth.users (id) values
 ('00000000-0000-4000-8000-000000000001'),
 ('00000000-0000-4000-8000-000000000002');
update public.profiles set role = 'super_admin' where id = '00000000-0000-4000-8000-000000000002';
update auth.users set email='test@example.invalid', email_confirmed_at=now() where id='00000000-0000-4000-8000-000000000001';
insert into public.services (id, slug, title_fr, status,published_at)
 values ('00000000-0000-4000-8000-000000000003', 'access-test', 'Test', 'published',now());

set local role anon;
do $$
begin
  if has_any_column_privilege('public.newsletter_subscribers', 'INSERT')
    or has_any_column_privilege('public.event_registrations', 'INSERT')
    or has_function_privilege('public.change_profile_role(uuid,public.user_role)', 'EXECUTE')
  then raise exception 'Unexpected anonymous access'; end if;
end $$;

set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000001';
do $$
begin
  update public.profiles set full_name = 'Test' where id = auth.uid();
  if not found then raise exception 'Self update failed'; end if;
  begin
    update public.profiles set role = 'super_admin' where id = auth.uid();
    raise exception 'Role writable';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.change_profile_role(auth.uid(), 'admin');
    raise exception 'Unauthorized role RPC';
  exception when insufficient_privilege then null;
  end;
  if has_any_column_privilege('public.volunteers','INSERT') then raise exception 'Direct volunteer insert'; end if;
  perform public.request_service('access-test',true);
  if has_column_privilege('public.volunteers', 'background_check_at', 'UPDATE')
    or has_column_privilege('public.volunteers', 'status', 'INSERT')
    or has_column_privilege('public.service_intakes', 'assigned_staff_id', 'INSERT')
    or has_column_privilege('public.service_intakes', 'case_notes', 'SELECT')
    or has_any_column_privilege('public.newsletter_subscribers', 'INSERT')
    or has_any_column_privilege('public.event_registrations', 'INSERT')
    or exists (select from public.service_intakes i cross join lateral public.intake_staff_details(i.id))
  then raise exception 'Unexpected member access'; end if;
end $$;

set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000002';
select public.change_profile_role('00000000-0000-4000-8000-000000000001', 'member');
reset role;
do $$
begin
  if not exists (select from public.audit_log where action = 'role_change'
    and entity_id = '00000000-0000-4000-8000-000000000001' and diff->>'after' = 'member')
  then raise exception 'Missing role audit'; end if;
end $$;
rollback;
