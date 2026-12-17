-- Isolated local fixtures only. Check owner access with another member in the same event.
begin;
insert into auth.users(id,email,email_confirmed_at) values
  ('00000000-0000-4000-8000-000000000091','one@example.invalid',now()),
  ('00000000-0000-4000-8000-000000000092','two@example.invalid',now());
update public.profiles set role='member',full_name='Original' where id in
  ('00000000-0000-4000-8000-000000000091','00000000-0000-4000-8000-000000000092');
insert into public.events(id,slug,title_fr,starts_at,ends_at,status,published_at)
  values ('00000000-0000-4000-8000-000000000093','portal-test','Test',
          now()+interval '1 day',now()+interval '2 days','published',now());
insert into public.volunteers(profile_id,skills) values
  ('00000000-0000-4000-8000-000000000091',array['welcome']),
  ('00000000-0000-4000-8000-000000000092',array['translation']);
insert into public.event_registrations(event_id,profile_id) values
  ('00000000-0000-4000-8000-000000000093','00000000-0000-4000-8000-000000000091'),
  ('00000000-0000-4000-8000-000000000093','00000000-0000-4000-8000-000000000092');

set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000091';
do $$
begin
  update public.profiles set full_name='Updated',phone='+15145550123',locale='en' where id=auth.uid();
  if not exists (select from public.profiles where id=auth.uid() and full_name='Updated'
    and phone='+15145550123' and locale='en') then raise exception 'Profile update failed'; end if;

  update public.profiles set full_name='Override',phone=null,locale='en'
    where id='00000000-0000-4000-8000-000000000092';
  if found then raise exception 'Cross-account update'; end if;
  if exists (select from public.profiles where id<>auth.uid()) then raise exception 'Profile leaked'; end if;
  begin
    update public.profiles set role='admin' where id=auth.uid();
    raise exception 'Direct role change';
  exception when insufficient_privilege then null; end;
  begin
    perform public.change_profile_role(auth.uid(),'super_admin');
    raise exception 'Role change via RPC';
  exception when insufficient_privilege then null; end;

  if (select count(*) from public.volunteers)<>1 or not exists
    (select from public.volunteers where profile_id=auth.uid() and skills=array['welcome'])
    then raise exception 'Volunteer visibility'; end if;
  if (select count(*) from public.event_registrations)<>1 or not exists
    (select from public.event_registrations where profile_id=auth.uid() and status='confirmed')
    then raise exception 'Registration visibility'; end if;
end $$;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000092';
do $$ begin
  if not exists(select from public.profiles where id=auth.uid() and full_name='Original'
      and locale='fr' and phone is null) then raise exception 'Other profile changed'; end if;
  if exists(select from public.volunteers where profile_id<>auth.uid())
    or exists(select from public.event_registrations where profile_id<>auth.uid())
    then raise exception 'Other member activity leaked'; end if;
end $$;
rollback;
