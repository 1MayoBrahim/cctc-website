begin;
insert into auth.users(id) values
 ('00000000-0000-4000-8000-000000000081'),
 ('00000000-0000-4000-8000-000000000082'),
 ('00000000-0000-4000-8000-000000000083');
update public.profiles set role='staff' where id='00000000-0000-4000-8000-000000000081';
update public.profiles set role='admin' where id='00000000-0000-4000-8000-000000000082';
update public.profiles set role='super_admin' where id='00000000-0000-4000-8000-000000000083';
insert into public.audit_log(actor_id,action,entity_type,diff)
 values('00000000-0000-4000-8000-000000000081','status_change','members','{"before":"pending"}');

set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000081';
do $$ begin
 if has_any_column_privilege('anon','public.audit_log','SELECT')
   or has_any_column_privilege('public.audit_log','INSERT')
   or has_any_column_privilege('public.audit_log','UPDATE')
   or has_table_privilege('public.audit_log','DELETE')
   or exists(select id from public.audit_log)
 then raise exception 'Unexpected audit access'; end if;
end $$;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000082';
do $$ begin
 perform id,at,actor_id,action,entity_type,entity_id from public.audit_log
   where actor_id='00000000-0000-4000-8000-000000000081';
 if not found then raise exception 'Admin cannot read'; end if;
 begin
   perform diff from public.audit_log;
   raise exception 'Audit payload exposed';
 exception when insufficient_privilege then null; end;
end $$;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000083';
do $$ begin
 if not exists(select id from public.audit_log where actor_id='00000000-0000-4000-8000-000000000081')
 then raise exception 'Super admin cannot read'; end if;
end $$;
rollback;
