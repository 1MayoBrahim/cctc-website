-- Disposable local database only. All records roll back.
begin;
insert into auth.users (id) values ('00000000-0000-4000-8000-000000000001');
update public.profiles set role = 'staff' where id = '00000000-0000-4000-8000-000000000001';

set local role service_role;
do $$
begin
  if has_any_column_privilege('public.newsletter_subscribers','INSERT')
     or has_any_column_privilege('public.contact_requests','SELECT')
     or has_column_privilege('public.contact_requests','status','INSERT') then
    raise exception 'Unexpected service grant';
  end if;
  for i in 1..3 loop
    insert into public.contact_requests (kind,full_name,email,message)
      values ('contact','Test','Test@example.invalid','Test');
  end loop;
  begin
    insert into public.contact_requests (kind,full_name,email,message)
      values ('assistance','Test','test@example.invalid','Test');
    raise check_violation;
  exception when raise_exception then null;
  end;
  begin
    perform public.request_newsletter('invalid','fr',repeat('a',64),repeat('b',64));
    raise exception 'Invalid email';
  exception when invalid_parameter_value then null;
  end;
  if not public.request_newsletter(' Test@example.invalid ','fr',repeat('a',64),repeat('b',64))
    then raise exception 'First request'; end if;
  if public.request_newsletter('test@example.invalid','en',repeat('c',64),repeat('d',64))
    then raise exception 'Cooldown'; end if;
end $$;

reset role;
update public.newsletter_subscribers set requested_at = now() - interval '25 hours'
  where email::text = 'test@example.invalid';
set local role service_role;
do $$
begin
  if public.confirm_newsletter(repeat('a',64)) then raise exception 'Expired'; end if;
  if not public.request_newsletter('test@example.invalid','en',repeat('c',64),repeat('d',64))
    then raise exception 'Resend'; end if;
  if public.confirm_newsletter(repeat('a',64)) then raise exception 'Old token'; end if;
  if not public.confirm_newsletter(repeat('c',64)) then raise exception 'Confirmation'; end if;
  if public.confirm_newsletter(repeat('c',64)) then raise exception 'Replay'; end if;
  if not public.unsubscribe_newsletter(repeat('d',64)) then raise exception 'Opt out'; end if;
  if public.unsubscribe_newsletter(repeat('d',64)) then raise exception 'Opt out replay'; end if;
end $$;

reset role;
update public.newsletter_subscribers set requested_at = now() - interval '1 hour'
  where email::text = 'test@example.invalid';
set local role service_role;
do $$
begin
  if public.request_newsletter('test@example.invalid','fr',repeat('e',64),repeat('f',64))
    then raise exception 'Opt out ignored'; end if;
  for i in 1..30 loop
    if not public.request_newsletter('mail'||i||'@example.invalid','fr',
        lpad(i::text,64,'0'),lpad(i::text,64,'f')) then raise exception 'Mail cap early'; end if;
  end loop;
  if public.request_newsletter('overflow@example.invalid','fr',repeat('e',64),repeat('f',64))
    then raise exception 'Mail cap'; end if;
end $$;
set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000001';
do $$
begin
  if exists (select from public.contact_requests)
    or has_any_column_privilege('public.contact_requests','INSERT')
    or has_column_privilege('public.contact_requests','message','UPDATE')
    or has_column_privilege('public.newsletter_subscribers','confirmation_digest','SELECT')
    or has_column_privilege('public.newsletter_subscribers','opt_out_digest','SELECT')
    or has_function_privilege('public.request_newsletter(text,text,text,text)','EXECUTE')
    or has_function_privilege('anon','public.confirm_newsletter(text)','EXECUTE')
    or has_function_privilege('anon','public.unsubscribe_newsletter(text)','EXECUTE')
    then raise exception 'Unauthorized access'; end if;
end $$;
reset role;
update public.profiles set role = 'admin' where id = '00000000-0000-4000-8000-000000000001';
set local role authenticated;
do $$
begin
  update public.contact_requests set status = 'closed' where email = 'test@example.invalid';
  if (select count(*) from public.contact_requests where status = 'closed' and email = 'test@example.invalid') <> 3
    then raise exception 'Admin review'; end if;
end $$;
rollback;
