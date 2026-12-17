begin;
insert into auth.users(id) values ('00000000-0000-4000-8000-000000000041'),('00000000-0000-4000-8000-000000000042');
update public.profiles set role='staff' where id='00000000-0000-4000-8000-000000000042';
set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000041';
do $$ begin
 begin
  insert into public.posts(slug,title) values ('test-news','Test');
  raise exception 'Non-staff insert';
 exception when insufficient_privilege then null; end;
end $$;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000042';
insert into public.posts(slug,title,author_profile_id) values ('test-news','Test',auth.uid());
insert into public.events(slug,title_fr,starts_at,ends_at) values ('test-event','Test',now(),now());
do $$
begin
 begin
  update public.events set capacity=0 where slug='test-event';
  raise exception 'Zero capacity accepted';
 exception when check_violation then null; end;
end $$;
insert into public.pages(slug,title,blocks) values ('test-page','Test','[{"type":"prose","text":"Test"}]');
insert into public.services(slug,title_fr) values ('test-service','Test');
update public.posts set status='published',published_at=now() where slug='test-news';
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000041';
do $$ begin
 if not exists(select from public.posts where slug='test-news') or exists(select from public.pages where slug='test-page')
 then raise exception 'Unexpected visibility'; end if;
 update public.posts set title='Changed' where slug='test-news';
 if found then raise exception 'Non-staff update'; end if;
end $$;
reset role;
do $$ begin
 if (select count(*) from public.audit_log where actor_id='00000000-0000-4000-8000-000000000042') <> 5
 then raise exception 'Missing editorial audit'; end if;
end $$;
rollback;
