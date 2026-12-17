-- RLS already checks staff membership. Limit editable columns across installations.
revoke insert,update,delete,truncate on public.services,public.events,public.posts,public.pages from public,anon,authenticated;
grant insert(slug,locale,title,excerpt,body_mdx,status,published_at,author_profile_id),
 update(slug,locale,title,excerpt,body_mdx,status,published_at) on public.posts to authenticated;
grant insert(slug,title_fr,title_en,description_fr,description_en,starts_at,ends_at,location,capacity,status,published_at),
 update(slug,title_fr,title_en,description_fr,description_en,starts_at,ends_at,location,capacity,status,published_at)
 on public.events to authenticated;
grant insert(slug,title_fr,title_en,summary_fr,summary_en,body_fr,body_en,status,published_at),
 update(title_fr,title_en,summary_fr,summary_en,body_fr,body_en,status,published_at)
 on public.services to authenticated;
grant insert(slug,locale,title,blocks,status,published_at),
 update(title,blocks,status,published_at) on public.pages to authenticated;

alter policy "pages public read" on public.pages using(status='published' and published_at<=now());

create function public.log_editorial_change() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 insert into public.audit_log(actor_id,action,entity_type,entity_id,diff)
 values(auth.uid(),lower(tg_op),tg_table_name,new.id,
   jsonb_build_object('status',new.status,'slug',new.slug,'previous_status',old.status));
 return new;
end $$;
revoke all on function public.log_editorial_change() from public,anon,authenticated;
create trigger audit_posts after insert or update on public.posts for each row execute function public.log_editorial_change();
create trigger audit_events after insert or update on public.events for each row execute function public.log_editorial_change();
create trigger audit_services after insert or update on public.services for each row execute function public.log_editorial_change();
create trigger audit_pages after insert or update on public.pages for each row execute function public.log_editorial_change();

create function public.check_event_capacity() returns trigger language plpgsql security definer
 set search_path='' as $$
begin
 if new.capacity is not null and (new.capacity < 1 or new.capacity <
    (select count(*) from public.event_registrations where event_id=new.id and status='confirmed'))
 then raise check_violation using message='Invalid capacity'; end if;
 return new;
end $$;
revoke all on function public.check_event_capacity() from public,anon,authenticated;
create trigger event_capacity before insert or update of capacity on public.events
 for each row execute function public.check_event_capacity();
