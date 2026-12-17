begin;
set local timezone='UTC';
insert into auth.users(id) values
 ('00000000-0000-4000-8000-000000000091'),('00000000-0000-4000-8000-000000000092'),
 ('00000000-0000-4000-8000-000000000093'),('00000000-0000-4000-8000-000000000094');
update public.profiles set role='staff' where id='00000000-0000-4000-8000-000000000091';
insert into public.volunteers(profile_id,status) values
 ('00000000-0000-4000-8000-000000000091','approved'),
 ('00000000-0000-4000-8000-000000000092','approved'),
 ('00000000-0000-4000-8000-000000000093','approved'),
 ('00000000-0000-4000-8000-000000000094','pending');

set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000091';
do $$
declare
  first_person uuid := '00000000-0000-4000-8000-000000000092';
  second_person uuid := '00000000-0000-4000-8000-000000000093';
  pending_person uuid := '00000000-0000-4000-8000-000000000094';
  invalid_end timestamptz;
begin
  if has_any_column_privilege('anon','public.volunteer_shifts','SELECT')
    or has_any_column_privilege('anon','public.volunteer_shifts','INSERT')
    or has_any_column_privilege('service_role','public.volunteer_shifts','INSERT')
    or has_table_privilege('public.volunteer_shifts','DELETE')
    or has_column_privilege('public.volunteer_shifts','id','UPDATE')
    or has_column_privilege('public.volunteer_shifts','updated_at','UPDATE')
    or has_column_privilege('public.volunteer_shifts','minutes','INSERT')
    or has_function_privilege('anon','public.my_volunteer_minutes()','EXECUTE')
    or has_function_privilege('service_role','public.my_volunteer_minutes()','EXECUTE')
    then raise exception 'Excessive grants'; end if;
  begin
    insert into public.volunteer_shifts(profile_id,title,location,starts_at,ends_at,status,minutes)
      values(first_person,'Bypass','Hall','2001-01-01','2001-01-02','attended',1);
    raise exception 'Attendance inserted directly';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.volunteer_shifts(profile_id,title,location,starts_at,ends_at)
      values(auth.uid(),'Self','Hall','2001-01-01','2001-01-02');
    raise exception 'Self assignment';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.volunteer_shifts(profile_id,title,location,starts_at,ends_at)
      values(pending_person,'Pending','Hall','2001-01-01','2001-01-02');
    raise exception 'Unapproved assignment';
  exception when check_violation then null; end;
  foreach invalid_end in array array['2001-01-01','2001-01-01 00:01:01','2001-01-02 00:01']::timestamptz[] loop
    begin
      insert into public.volunteer_shifts(profile_id,title,location,starts_at,ends_at)
        values(first_person,'Invalid','Hall','2001-01-01',invalid_end);
      raise exception 'Invalid duration';
    exception when check_violation then null; end;
  end loop;
  insert into public.volunteer_shifts(profile_id,title,location,starts_at,ends_at) values
    (first_person,'A','Hall','2001-01-01 01:00','2001-01-01 02:00'),
    (first_person,'B','Hall','2001-01-01 02:00','2001-01-01 02:01'),
    (second_person,'C','Hall','2001-01-01 01:00','2001-01-01 02:00'),
    (first_person,'D','Hall','2100-01-01','2100-01-02');
  begin
    update public.volunteer_shifts set starts_at='2001-01-01 01:59' where title='B';
    raise exception 'Overlap allowed';
  exception when exclusion_violation then null; end;
  begin
    update public.volunteer_shifts set profile_id=auth.uid() where title='B';
    raise exception 'Self reassignment';
  exception when insufficient_privilege then null; end;
  begin
    update public.volunteer_shifts set profile_id=pending_person where title='B';
    raise exception 'Pending reassignment';
  exception when check_violation then null; end;
  update public.volunteer_shifts set profile_id=second_person,location='Room' where title='B';
  if not found then raise exception 'Scheduled reassignment failed'; end if;
  begin
    update public.volunteer_shifts set status='absent' where title='D';
    raise exception 'Early absence allowed';
  exception when check_violation then null; end;
  begin
    update public.volunteer_shifts set status='attended',minutes=60 where title='D';
    raise exception 'Early attendance allowed';
  exception when check_violation then null; end;
  begin
    update public.volunteer_shifts set status='attended',minutes=61 where title='A';
    raise exception 'Excess minutes';
  exception when check_violation then null; end;
  begin
    update public.volunteer_shifts set status='attended' where title='A';
    raise exception 'Zero attendance';
  exception when check_violation then null; end;
  begin
    update public.volunteer_shifts set status='absent',minutes=1 where title='A';
    raise exception 'Non-attendance minutes';
  exception when check_violation then null; end;
  update public.volunteer_shifts set status='attended',minutes=60 where title='A';
  begin
    update public.volunteer_shifts set status='scheduled',minutes=0,title='Rewrite' where title='A';
    raise exception 'Schedule changed during correction';
  exception when check_violation then null; end;
  update public.volunteer_shifts set status='absent',minutes=0 where title='A';
  update public.volunteer_shifts set status='attended',minutes=45 where title='A';
  update public.volunteer_shifts set status='cancelled' where title='C';
  insert into public.volunteer_shifts(profile_id,title,location,starts_at,ends_at)
    values(second_person,'Replacement','Hall','2001-01-01 01:00','2001-01-01 02:00');
  begin
    update public.volunteer_shifts set status='scheduled' where title='C';
    raise exception 'Restored overlap';
  exception when exclusion_violation then null; end;
  update public.volunteer_shifts set status='attended',minutes=1 where title='B';
  if public.my_volunteer_minutes()<>0 then raise exception 'Staff saw others minutes'; end if;
end $$;

set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000092';
do $$ begin
  if public.my_volunteer_minutes()<>45 or (select count(*) from public.volunteer_shifts)<>2
    or exists(select from public.volunteer_shifts where profile_id<>auth.uid())
    then raise exception 'Owner totals or scope'; end if;
  update public.volunteer_shifts set minutes=10 where title='A';
  if found then raise exception 'Owner edit'; end if;
  begin
    insert into public.volunteer_shifts(profile_id,title,location,starts_at,ends_at)
      values('00000000-0000-4000-8000-000000000093','Other','Hall','2002-01-01','2002-01-02');
    raise exception 'Nonstaff assignment';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
update public.profiles set role='admin' where id='00000000-0000-4000-8000-000000000092';
set local role authenticated;
do $$ begin
  update public.volunteer_shifts set minutes=1 where title='A';
  if found then raise exception 'Admin edited own attendance'; end if;
  if (select count(*) from public.volunteer_shifts)<>5 or public.my_volunteer_minutes()<>45
    then raise exception 'Admin scope'; end if;
end $$;
reset role;
do $$ begin
  if (select count(*) from public.audit_log where entity_type='volunteer_shifts')<>11
    or exists(select from public.audit_log where entity_type='volunteer_shifts'
      and (diff - 'status' - 'minutes' - 'previous_status' - 'previous_minutes') <> '{}'::jsonb)
    then raise exception 'Shift audit'; end if;
end $$;
rollback;
