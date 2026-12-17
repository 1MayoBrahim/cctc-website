begin;
insert into auth.users(id) values
 ('00000000-0000-4000-8000-000000000091'),
 ('00000000-0000-4000-8000-000000000092'),
 ('00000000-0000-4000-8000-000000000093');
update public.profiles set role='staff' where id='00000000-0000-4000-8000-000000000091';
update public.profiles set role='admin' where id='00000000-0000-4000-8000-000000000092';
update public.profiles set role='super_admin' where id='00000000-0000-4000-8000-000000000093';
set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000092';
insert into public.studio_media(id,title,folder,alt_fr,alt_en,published)
 values ('00000000-0000-4000-8000-000000000094','Test','Test','Test','Test',true);
insert into public.homepage(locale,title,image_id,featured_title,featured_path)
 values ('fr','Accueil','00000000-0000-4000-8000-000000000094','Services','/services');
do $$
declare
 path text;
begin
 if has_column_privilege('public.homepage','locale','UPDATE')
    or has_column_privilege('public.homepage','id','INSERT')
    or has_column_privilege('public.homepage','updated_at','UPDATE')
    or has_table_privilege('public.homepage','DELETE')
 then raise exception 'Excess grants'; end if;
 foreach path in array array[null,'//example.invalid','https://example.invalid','/a//b',
    '/'||chr(92)||'example.invalid','/'||chr(9)||'/example.invalid','/'||repeat('x',300)] loop
   begin
     update public.homepage set featured_path=path where locale='fr';
     raise exception 'Unsafe or missing link';
   exception when check_violation then null; end;
 end loop;
 begin
   insert into public.homepage(locale) values ('es');
   raise exception 'Bad locale';
 exception when check_violation then null; end;
 begin
   update public.homepage set title=repeat('x',141) where locale='fr';
   raise exception 'Long title';
 exception when check_violation then null; end;
 begin
   update public.homepage set image_id='00000000-0000-4000-8000-000000000095' where locale='fr';
   raise exception 'Bad image';
 exception when foreign_key_violation then null; end;
end $$;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000091';
do $$ begin
 update public.homepage set title='Changed';
 if found then raise exception 'Staff can edit'; end if;
 begin
   insert into public.homepage(locale) values ('en');
   raise exception 'Staff can create';
 exception when insufficient_privilege then null; end;
end $$;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000093';
insert into public.homepage(locale) values ('en');
update public.homepage set announcement='News',lead='Welcome' where locale='en';
set local role anon;
do $$ begin
 if (select count(*) from public.homepage)<>2
   or not exists(select from public.homepage where locale='en' and announcement='News')
   or has_any_column_privilege('public.homepage','INSERT')
   or has_any_column_privilege('public.homepage','UPDATE')
 then raise exception 'Guest access'; end if;
end $$;
reset role;
do $$ begin
 if (select count(*) from public.audit_log a join public.homepage h on a.entity_id=h.id
   where entity_type='homepage' and diff is null and actor_id is not null)<>3
 then raise exception 'Homepage audit'; end if;
end $$;
rollback;
