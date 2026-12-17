begin;
insert into public.posts (slug,title,status,published_at) values
 ('test-past','Test','published',now()),
 ('test-future','Test','published',now()+interval '1 day'),
 ('test-null','Test','published',null),
 ('test-draft','Test','draft',now());
insert into public.events(slug,title_fr,status,published_at,starts_at,ends_at)
 select slug,title,status,published_at,now()+interval '2 days',now()+interval '3 days'
 from public.posts where slug like 'test-%';
set local role anon;
do $$ begin
 if (select count(*) from public.posts where slug like 'test-%') <> 1
  or (select count(*) from public.events where slug like 'test-%') <> 1
  or not exists (select from public.events where slug='test-past')
  or not exists (select from public.posts where slug='test-past')
 then raise exception 'Unexpected anonymous editorial visibility'; end if;
end $$;
rollback;
