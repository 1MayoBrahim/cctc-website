begin;
insert into auth.users(id,email,email_confirmed_at) values
 ('00000000-0000-4000-8000-000000000071','board-admin@example.invalid',now());
update public.profiles set role='admin' where id='00000000-0000-4000-8000-000000000071';
set local role authenticated;

-- Ordinary user cannot create a board member.
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000072';
do $$ begin
 insert into public.board_members(full_name,role_fr,role_en,bio_fr,bio_en)
   values ('Interloper','Président','Chair','Bio','Bio');
 raise exception 'Ordinary user created a board member';
exception when insufficient_privilege then null;
end $$;

-- Staff/admin can create, publish, archive; validation rejects bad input.
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000071';
do $$ begin
 if has_table_privilege('public.board_members','DELETE')
    or has_column_privilege('public.board_members','created_at','UPDATE') then
   raise exception 'Extra grants';
 end if;
 begin
   insert into public.board_members(full_name,role_fr,role_en,bio_fr,bio_en,email)
     values ('Bad email','Président','Chair','Bio','Bio','not-an-email');
   raise exception 'Invalid email accepted';
 exception when check_violation then null; end;
 begin
   insert into public.board_members(full_name,role_fr,role_en,bio_fr,bio_en)
     values ('Blank bio','Président','Chair','','Bio');
   raise exception 'Blank bio accepted';
 exception when check_violation then null; end;
 insert into public.board_members(full_name,role_fr,role_en,bio_fr,bio_en)
   values ('Fatimé Exemple','Présidente','Chair','Membre fondatrice.','Founding member.');
 insert into public.board_members(full_name,role_fr,role_en,bio_fr,bio_en,status)
   values ('Mahamat Exemple','Trésorier','Treasurer','Comptable.','Accountant.','published');
 update public.board_members set status='archived' where full_name='Fatimé Exemple';
end $$;

-- Only published rows are visible anonymously; published_at managed by trigger.
set local request.jwt.claim.sub='';
set local role anon;
do $$ begin
 if exists(select from public.board_members where full_name='Fatimé Exemple')
    or not exists(
      select from public.board_members
      where full_name='Mahamat Exemple'
        and published_at is not null and published_at<=now()
    )
 then raise exception 'Unexpected board member visibility'; end if;
end $$;

-- Audit trail records each write.
reset role;
do $$ begin
 if (select count(*) from public.audit_log
     where entity_type='board_members'
       and actor_id='00000000-0000-4000-8000-000000000071') <> 3
 then raise exception 'Missing board member audit'; end if;
end $$;
rollback;
