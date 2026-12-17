-- Keep existing partner rows and media references intact.
alter table public.partners
  add column name_en text,
  add column kind text not null default 'partner' check (kind in ('partner','sponsor')),
  add column updated_at timestamptz not null default now();
alter policy "partners public read" on public.partners
  using (status='published' and (published_at is null or published_at<=now()));
-- The existing "partners staff write" ALL policy covers private reads and edits.
revoke insert,update,delete,truncate on public.partners from public,anon,authenticated;
grant insert(name,name_en,kind,url,order_index,status),
  update(name,name_en,kind,url,order_index,status) on public.partners to authenticated;

create function public.prepare_partner() returns trigger language plpgsql set search_path='' as $$
begin
  if char_length(new.name) not between 1 and 160 or new.name !~ '[^[:space:]]'
    or new.name ~ '[[:cntrl:]]'
    or (new.name_en is not null and (char_length(new.name_en) not between 1 and 160
      or new.name_en !~ '[^[:space:]]' or new.name_en ~ '[[:cntrl:]]'))
    or (new.url is not null and (char_length(new.url)>2048
      or new.url !~* '^https://[a-z0-9.-]+[.][a-z]{2,}([/?#]|$)'
      or new.url ~ '[[:space:][:cntrl:]]' or strpos(new.url,chr(92))>0)) then
    raise check_violation using message='Invalid partner fields';
  end if;
  if new.status='published' and (tg_op='INSERT' or old.status<>'published') then
    new.published_at:=now();
  elsif new.status<>'published' then
    new.published_at:=null;
  end if;
  new.updated_at:=clock_timestamp();
  return new;
end $$;
revoke all on function public.prepare_partner() from public,anon,authenticated;
create trigger prepare_partner before insert or update on public.partners
  for each row execute function public.prepare_partner();

create function public.audit_partner() returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into public.audit_log(actor_id,action,entity_type,entity_id,diff)
    values(auth.uid(),lower(tg_op),'partners',new.id,jsonb_build_object(
      'kind',new.kind,'status',new.status,'previous_status',old.status));
  return new;
end $$;
revoke all on function public.audit_partner() from public,anon,authenticated;
create trigger audit_partner after insert or update on public.partners
  for each row execute function public.audit_partner();
