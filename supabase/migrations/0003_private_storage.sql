-- Server uploads only. Reuse empty private buckets, never silently adopt files.
do $$
begin
  if not exists (select from pg_catalog.pg_class where oid = 'storage.objects'::regclass
                 and relrowsecurity) then
    raise exception 'Storage object RLS must be enabled first';
  end if;
  insert into storage.buckets (id, name, public)
    values ('receipts', 'receipts', false), ('intake-documents', 'intake-documents', false)
    on conflict (id) do nothing;
  if exists (select from storage.buckets where id in ('receipts', 'intake-documents')
             and (public is distinct from false or name is distinct from id))
     or exists (select from storage.objects where bucket_id in ('receipts', 'intake-documents')) then
    raise exception 'Review existing CCTC storage configuration and objects before migration';
  end if;
end $$;

-- Match the full receipt path. Ambiguous legacy mappings fail closed.
-- Intake paths use <intake UUID>/<filename>. Never trust upload metadata.
create function public.can_read_cctc_file(bucket text, object_path text)
returns boolean language sql stable security definer set search_path = '' as $$
  select case
    when auth.uid() is null then false
    when bucket = 'receipts' then (
      select count(*) = 1 and coalesce(bool_and(d.profile_id = auth.uid()), false)
      from public.tax_receipts r join public.donations d on d.id = r.donation_id
      where r.pdf_storage_path = object_path
    )
    when bucket = 'intake-documents' then exists (
      select from public.service_intakes i
      where i.id::text = split_part(object_path, '/', 1)
        and object_path ~ '^[^/]+/[^/]+$'
        and (i.profile_id = auth.uid()
          or (i.assigned_staff_id = auth.uid() and public.is_staff(auth.uid())))
    )
    else false
  end;
$$;
revoke all on function public.can_read_cctc_file(text, text) from public, anon;
grant execute on function public.can_read_cctc_file(text, text) to authenticated;

-- The restrictive policies also constrain any broader permissive policies.
create policy "CCTC private file reads" on storage.objects for select to authenticated
  using (bucket_id in ('receipts','intake-documents'));
create policy "CCTC private file scope" on storage.objects as restrictive for select to authenticated
  using (bucket_id not in ('receipts','intake-documents')
    or public.can_read_cctc_file(bucket_id, name));
create policy "CCTC private files exclude guests" on storage.objects as restrictive for select to anon
  using (bucket_id not in ('receipts','intake-documents'));
create policy "CCTC private files server insert" on storage.objects as restrictive for insert to anon, authenticated
  with check (bucket_id not in ('receipts','intake-documents'));
create policy "CCTC private files server update" on storage.objects as restrictive for update to anon, authenticated
  using (bucket_id not in ('receipts','intake-documents'))
  with check (bucket_id not in ('receipts','intake-documents'));
create policy "CCTC private files server delete" on storage.objects as restrictive for delete to anon, authenticated
  using (bucket_id not in ('receipts','intake-documents'));
