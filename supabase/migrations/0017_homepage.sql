-- Each row represents live localized content. Missing rows and fields use site defaults.
create table public.homepage (
  locale text primary key check (locale in ('fr','en')),
  id uuid not null unique default extensions.gen_random_uuid(),
  title text check (char_length(title) between 1 and 140 and title ~ '[^[:space:]]'),
  lead text check (char_length(lead) between 1 and 500 and lead ~ '[^[:space:]]'),
  announcement text check (char_length(announcement) between 1 and 220 and announcement ~ '[^[:space:]]'),
  image_id uuid references public.studio_media(id),
  featured_title text check (char_length(featured_title) between 1 and 120 and featured_title ~ '[^[:space:]]'),
  featured_path text check (
    char_length(featured_path) between 1 and 300 and left(featured_path,1)='/'
    and strpos(featured_path,'//')=0 and strpos(featured_path,chr(92))=0
    and featured_path !~ '[[:space:][:cntrl:]]'
  ),
  updated_at timestamptz not null default now(),
  check ((featured_title is null) = (featured_path is null))
);
alter table public.homepage enable row level security;
revoke all on public.homepage from public,anon,authenticated,service_role;
grant select on public.homepage to anon,authenticated;
grant insert(locale,title,lead,announcement,image_id,featured_title,featured_path),
  update(title,lead,announcement,image_id,featured_title,featured_path) on public.homepage to authenticated;
create policy "Live homepage" on public.homepage for select to anon,authenticated using (true);
create policy "Admin homepage creation" on public.homepage for insert to authenticated
  with check (public.is_admin(auth.uid()));
create policy "Admin homepage edits" on public.homepage for update to authenticated
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));
create trigger touch_homepage before update on public.homepage
  for each row execute function public.tg_touch_updated_at();

create function public.audit_homepage() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  insert into public.audit_log(actor_id,action,entity_type,entity_id)
    values(auth.uid(),lower(tg_op),'homepage',new.id);
  return new;
end $$;
revoke all on function public.audit_homepage() from public,anon,authenticated,service_role;
create trigger audit_homepage after insert or update on public.homepage
  for each row execute function public.audit_homepage();
