-- Isolated storage mock only.
begin;
create policy "Test unrelated permissive grant" on storage.objects for all to anon,authenticated
  using (true) with check (true);
insert into storage.objects(bucket_id,name) values('studio-media','private.webp');
insert into auth.users(id) values
 ('00000000-0000-4000-8000-000000000091'),
 ('00000000-0000-4000-8000-000000000092'),
 ('00000000-0000-4000-8000-000000000093');
update public.profiles set role='staff' where id='00000000-0000-4000-8000-000000000091';
update public.profiles set role='admin' where id='00000000-0000-4000-8000-000000000092';
update public.profiles set role='super_admin' where id='00000000-0000-4000-8000-000000000093';

set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000092';
insert into public.studio_media(id,title,folder,alt_fr,alt_en) values
 ('00000000-0000-4000-8000-000000000094','Private','Test','Test','Test'),
 ('00000000-0000-4000-8000-000000000095','Public','Test','Test','Test');
do $$ begin
 if (select count(*) from public.studio_media where published=false)<>2
   or has_table_privilege('public.studio_media','DELETE')
   or has_column_privilege('public.studio_media','id','UPDATE')
   or has_column_privilege('public.studio_media','created_at','INSERT')
   or exists(select from storage.objects where bucket_id='studio-media')
 then raise exception 'Admin scope'; end if;
 begin
   insert into storage.objects(bucket_id,name) values('studio-media','forged.webp');
   raise exception 'Direct client upload';
 exception when insufficient_privilege then null; end;
 begin
   update public.studio_media set alt_en=' ';
   raise exception 'Blank alternative text';
 exception when check_violation then null; end;
 begin
   update public.studio_media set folder=repeat('x',61);
   raise exception 'Long folder';
 exception when check_violation then null; end;
end $$;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000093';
update public.studio_media set published=true where title='Public';
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000091';
do $$ begin
 if (select count(*) from public.studio_media)<>1 or exists(select from public.studio_media where not published)
 then raise exception 'Staff visibility'; end if;
 update public.studio_media set title='Override';
 if found then raise exception 'Staff can edit'; end if;
 begin
   insert into public.studio_media(id,title,folder,alt_fr,alt_en)
     values('00000000-0000-4000-8000-000000000096','Test','Test','Test','Test');
   raise exception 'Staff can create';
 exception when insufficient_privilege then null; end;
end $$;
set local role anon;
do $$ begin
 if (select count(*) from public.studio_media where published)<>1
   or exists(select from public.studio_media where not published)
   or exists(select from storage.objects where bucket_id='studio-media')
   or has_any_column_privilege('public.studio_media','INSERT')
 then raise exception 'Guest scope'; end if;
end $$;
reset role;
do $$ begin
 if not exists(select from storage.buckets where id='studio-media' and public=false)
   or (select count(*) from public.audit_log where entity_type='studio_media')<>3
   or exists(select from public.audit_log where entity_type='studio_media'
      and diff - 'published' - 'previous_published' <> '{}'::jsonb)
 then raise exception 'Bucket or audit mismatch'; end if;
end $$;
rollback;
