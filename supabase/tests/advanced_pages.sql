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
insert into public.pages(slug,title,blocks) values
 ('rich-page','Rich','[{"type":"heading","text":"Title"},{"type":"prose","text":"Body"}]');
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000091';
insert into public.pages(slug,title,blocks) values
 ('plain-page','Plain','[{"type":"prose","text":"First"}]');
do $$
declare
  candidate jsonb;
begin
  update public.pages set blocks='[{"type":"prose","text":"Second"}]' where slug='plain-page';
  if not found then raise exception 'Staff cannot edit simple page'; end if;
  update public.pages set blocks='[{"type":"prose","text":"Replaced"}]' where slug='rich-page';
  if found then raise exception 'Staff replaced advanced page'; end if;
  update public.pages set title='Replaced' where slug='rich-page';
  if found then raise exception 'Staff renamed advanced page'; end if;
  for candidate in select value from jsonb_array_elements(
    '[[],{},null,[{"type":"prose","text":1}],[{"type":"prose","text":"a","html":"b"}],
      [{"type":"prose","text":"a"},{"type":"prose","text":"b"}],[{"type":"heading","text":"x"}]]')
  loop
    begin
      insert into public.pages(slug,title,blocks) values ('blocked','Blocked',candidate);
      raise exception 'Staff inserted advanced page';
    exception when insufficient_privilege then null; end;
    begin
      update public.pages set blocks=candidate where slug='plain-page';
      raise exception 'Staff changed simple page to advanced';
    exception when insufficient_privilege then null; end;
  end loop;
end $$;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000093';
do $$ begin
  update public.pages set title='Revised' where slug='rich-page';
  if not found then raise exception 'Super admin edit denied'; end if;
end $$;
rollback;
