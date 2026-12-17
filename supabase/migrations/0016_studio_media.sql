-- Storage access goes through the server, including for published assets.
do $$
begin
  if not exists (select from pg_catalog.pg_class where oid = 'storage.objects'::regclass
                 and relrowsecurity) then
    raise exception 'Storage object RLS must be enabled first';
  end if;
  insert into storage.buckets (id, name, public)
    values ('studio-media','studio-media',false) on conflict (id) do nothing;
  if exists (select from storage.buckets where id='studio-media'
               and (public is distinct from false or name is distinct from id))
     or exists (select from storage.objects where bucket_id='studio-media') then
    raise exception 'Review existing studio-media bucket first';
  end if;
end $$;
create policy "Studio objects server only" on storage.objects
  as restrictive for all to anon,authenticated
  using (bucket_id <> 'studio-media') with check (bucket_id <> 'studio-media');

create table public.studio_media (
  id uuid primary key,
  title text not null check (char_length(title) between 1 and 120 and title ~ '[^[:space:]]'),
  folder text not null check (char_length(folder) between 1 and 60 and folder ~ '[^[:space:]]'),
  alt_fr text not null check (char_length(alt_fr) between 1 and 300 and alt_fr ~ '[^[:space:]]'),
  alt_en text not null check (char_length(alt_en) between 1 and 300 and alt_en ~ '[^[:space:]]'),
  published boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.studio_media enable row level security;
revoke all on public.studio_media from public,anon,authenticated,service_role;
grant select on public.studio_media to anon,authenticated;
grant insert(id,title,folder,alt_fr,alt_en,published),update(title,folder,alt_fr,alt_en,published)
  on public.studio_media to authenticated;
create policy "Published media" on public.studio_media for select to anon,authenticated
  using (published);
create policy "Admin media preview" on public.studio_media for select to authenticated
  using (public.is_admin(auth.uid()));
create policy "Admin media creation" on public.studio_media for insert to authenticated
  with check (public.is_admin(auth.uid()));
create policy "Admin media changes" on public.studio_media for update to authenticated
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

create function public.audit_studio_media() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  insert into public.audit_log(actor_id,action,entity_type,entity_id,diff)
    values(auth.uid(),lower(tg_op),'studio_media',new.id,
      jsonb_build_object('published',new.published,'previous_published',old.published));
  return new;
end $$;
revoke all on function public.audit_studio_media() from public,anon,authenticated,service_role;
create trigger audit_studio_media after insert or update on public.studio_media
  for each row execute function public.audit_studio_media();
