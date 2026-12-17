-- psql -v ON_ERROR_STOP=1 against an isolated local database only.
begin;
insert into auth.users (id, email, email_confirmed_at) values
  ('00000000-0000-4000-8000-000000000001', 'applicant@example.invalid', now()),
  ('00000000-0000-4000-8000-000000000002', 'reviewer@example.invalid', null);
update public.profiles set full_name = E' \t ' where id = '00000000-0000-4000-8000-000000000001';
update public.profiles set role = 'staff', full_name = 'Reviewer'
  where id = '00000000-0000-4000-8000-000000000002';

set local role anon;
do $$
begin
  perform public.apply_for_membership('Changed', true);
  raise exception 'Guest allowed';
exception when insufficient_privilege then null;
end $$;

set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000002';
do $$
begin
  perform public.apply_for_membership('Changed', true);
  raise exception 'Unconfirmed email allowed';
exception when insufficient_privilege then null;
end $$;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000001';
do $$
declare
  bad_name text;
begin
  begin
    perform public.apply_for_membership('Applicant', false);
    raise exception 'Missing consent accepted';
  exception when invalid_parameter_value then null;
  end;
  foreach bad_name in array array[null, '', '  ', E'Bad\tName', repeat('x',121)] loop
    begin
      perform public.apply_for_membership(bad_name, true);
      raise exception 'Invalid name accepted';
    exception when invalid_parameter_value then null;
    end;
  end loop;
  begin
    insert into public.members (profile_id, status, membership_year) values (auth.uid(), 'active', 2025);
    raise exception 'Direct membership creation allowed';
  exception when insufficient_privilege then null;
  end;
  perform public.apply_for_membership('  Applicant  ', true);
  perform public.apply_for_membership('Changed', true);
  perform public.apply_for_membership('Changed', true);
  if (select count(*) from public.members where profile_id = auth.uid() and status = 'pending'
      and membership_year = to_char(now() at time zone 'America/Toronto', 'YYYY')::int
      and paid_at is null and card_id is null and amount_cents is null) <> 1
    then raise exception 'Invalid application'; end if;
  if not exists (select from public.profiles where id = auth.uid() and full_name = 'Applicant')
    then raise exception 'Name missing or overwritten'; end if;
  update public.members set status = 'active' where profile_id = auth.uid();
  if found then raise exception 'Applicant self approval'; end if;
end $$;

reset role;
update public.profiles set role = 'staff' where id = '00000000-0000-4000-8000-000000000001';
set local role authenticated;
do $$
begin
  if not exists (select from public.profiles where id = auth.uid() and full_name = 'Applicant')
    then raise exception 'Name missing or overwritten'; end if;
  update public.members set status = 'active' where profile_id = auth.uid();
  if found then raise exception 'Staff self approval'; end if;
end $$;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000002';
update public.members set status = 'active', card_id = 'test-card'
  where profile_id = '00000000-0000-4000-8000-000000000001';
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000001';
do $$
begin
  perform public.apply_for_membership('Changed', true);
  if not exists (select from public.members where profile_id = auth.uid()
      and status = 'active' and card_id = 'test-card')
    then raise exception 'Reviewer decision missing'; end if;
end $$;
reset role;
do $$
begin
  if (select count(*) from public.audit_log a join public.members m on m.id=a.entity_id
      where a.action='membership_application' and a.actor_id=m.profile_id
      and a.diff->>'consent'='true' and a.diff->>'notice'='membership-v1') <> 1
    then raise exception 'Expected one consent record'; end if;
end $$;
rollback;
