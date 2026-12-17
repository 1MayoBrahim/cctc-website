begin;
insert into auth.users(id,email,email_confirmed_at) values
 ('00000000-0000-4000-8000-000000000061','partner-editor@example.invalid',now());
update public.profiles set role='staff' where id='00000000-0000-4000-8000-000000000061';
set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000062';
do $$ begin
 insert into public.partners(name) values ('Not permitted');
 raise exception 'Ordinary user created a partner';
exception when insufficient_privilege then null;
end $$;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000061';
do $$ begin
 if has_column_privilege('public.partners','logo_media_id','UPDATE')
   or has_table_privilege('public.partners','DELETE') then raise exception 'Extra grants'; end if;
 begin
   insert into public.partners(name,url) values ('Invalid website','http://example.invalid');
   raise exception 'HTTP accepted';
 exception when check_violation then null; end;
 insert into public.partners(name,name_en,url) values ('Test partenaire','Test partner','https://example.invalid');
 insert into public.partners(name,kind,status) values ('Test commanditaire','sponsor','published');
 update public.partners set status='published' where name='Test partenaire';
 update public.partners set status='archived' where name='Test commanditaire';
end $$;
set local request.jwt.claim.sub='';
set local role anon;
do $$ begin
 if exists(select from public.partners where name='Test commanditaire')
   or not exists(select from public.partners where name='Test partenaire' and published_at<=now())
   then raise exception 'Unexpected partner visibility'; end if;
end $$;
reset role;
do $$ begin
 if (select count(*) from public.audit_log where entity_type='partners'
   and actor_id='00000000-0000-4000-8000-000000000061')<>4 then raise exception 'Missing partner audit'; end if;
end $$;
rollback;
