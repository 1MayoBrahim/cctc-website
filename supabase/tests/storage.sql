-- Disposable local database only. Simulate a permissive policy on another app.
begin;
create policy "test broad storage grant" on storage.objects for all to anon, authenticated
  using (true) with check (true);
insert into auth.users (id) values
 ('00000000-0000-4000-8000-000000000001'),
 ('00000000-0000-4000-8000-000000000002'),
 ('00000000-0000-4000-8000-000000000003');
update public.profiles set role = 'staff' where id in
 ('00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000003');
insert into public.services (id, slug, title_fr)
 values ('00000000-0000-4000-8000-000000000004', 'storage-test', 'Test');
insert into public.service_intakes (id, profile_id, assigned_staff_id, service_id) values
 ('00000000-0000-4000-8000-000000000005', '00000000-0000-4000-8000-000000000001',
  '00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000004');
insert into public.donations (id, profile_id, amount_cents)
 values ('00000000-0000-4000-8000-000000000006','00000000-0000-4000-8000-000000000001',100);
insert into public.tax_receipts (donation_id, receipt_number, pdf_storage_path, total_cents, address_snapshot)
 values ('00000000-0000-4000-8000-000000000006','storage-test','test.pdf',100,'{}');
insert into storage.objects (bucket_id, name) values
 ('receipts','test.pdf'), ('receipts','unknown.pdf'),
 ('intake-documents','00000000-0000-4000-8000-000000000005/test.pdf'),
 ('intake-documents','bogus/test.pdf');

set local role anon;
do $$
begin
  if exists (select from storage.objects where bucket_id in ('receipts','intake-documents'))
    then raise exception 'Guest read'; end if;
end $$;
set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000001';
do $$
begin
  if (select count(*) from storage.objects where bucket_id in ('receipts','intake-documents')) <> 2
    then raise exception 'Owner scope'; end if;
  begin
    insert into storage.objects (bucket_id,name) values ('receipts','forged.pdf');
    raise exception 'Client upload';
  exception when insufficient_privilege then null;
  end;
  update storage.objects set name = 'changed.pdf' where bucket_id = 'receipts';
  if found then raise exception 'Client overwrite'; end if;
  delete from storage.objects where bucket_id = 'intake-documents';
  if found then raise exception 'Client delete'; end if;
end $$;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000002';
do $$
begin
  if exists (select from storage.objects where bucket_id = 'receipts')
    or (select count(*) from storage.objects where bucket_id = 'intake-documents') <> 1
    then raise exception 'Assigned staff scope'; end if;
end $$;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000003';
do $$
begin
  if exists (select from storage.objects where bucket_id in ('receipts','intake-documents'))
    then raise exception 'Unassigned staff read'; end if;
end $$;
rollback;
