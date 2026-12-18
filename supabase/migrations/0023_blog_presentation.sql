-- Keep the legacy media reference intact. Studio stores its images separately.
alter table public.posts add column featured_image_id uuid
  references public.studio_media(id) on delete set null;
grant insert(category_id,featured_image_id), update(category_id,featured_image_id)
  on public.posts to authenticated;
create index posts_topic_date on public.posts(locale,category_id,published_at desc,slug);
create index posts_featured_image on public.posts(featured_image_id) where featured_image_id is not null;

create function public.check_post_image() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
  if new.featured_image_id is not null and
     (tg_op='INSERT' or new.featured_image_id is distinct from old.featured_image_id) and
     not exists(select from public.studio_media where id=new.featured_image_id and published) then
    raise check_violation using message='Choose a published image';
  end if;
  return new;
end $$;
revoke all on function public.check_post_image() from public,anon,authenticated;
create trigger check_post_image before insert or update of featured_image_id on public.posts
  for each row execute function public.check_post_image();

insert into public.post_categories(slug,name_fr,name_en) values
 ('integration','Intégration','Settlement'),
 ('culture','Culture','Culture'),
 ('education','Éducation','Education'),
 ('entrepreneuriat','Entrepreneuriat','Entrepreneurship'),
 ('benevolat','Bénévolat','Volunteering')
on conflict(slug) do nothing;
