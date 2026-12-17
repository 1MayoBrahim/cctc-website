-- Run on a fresh isolated test database.
begin;
insert into auth.users(id) values
 ('00000000-0000-4000-8000-000000000091'),
 ('00000000-0000-4000-8000-000000000092'),
 ('00000000-0000-4000-8000-000000000093'),
 ('00000000-0000-4000-8000-000000000094');
update public.profiles set role='staff' where id='00000000-0000-4000-8000-000000000091';
update public.profiles set role='admin' where id='00000000-0000-4000-8000-000000000092';
update public.profiles set role='super_admin' where id='00000000-0000-4000-8000-000000000093';

set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000092';
do $$ declare totals record;
begin
  select * into strict totals from public.dashboard_giving();
  if (totals.donation_count,totals.donation_cents,totals.test_count,totals.test_cents)
    is distinct from (0,0,0,0) then raise exception 'Empty ledger totals'; end if;
  if has_function_privilege('anon','public.dashboard_giving()','EXECUTE')
    or has_function_privilege('service_role','public.dashboard_giving()','EXECUTE')
    then raise exception 'Unexpected grant'; end if;
end $$;
reset role;

insert into public.donations(status,currency,amount_cents,created_at) values
 ('succeeded','CAD',125,'2010-01-01'),('succeeded','CAD',200,now()),
 ('succeeded','USD',500,now()),('pending','CAD',900,now()),
 ('refunded','CAD',1000,now()),('failed','CAD',1500,now());
insert into public.stripe_test_payments(profile_id,id,amount_cents,event_id,checkout_session_id,payment_intent_id)
 values ('00000000-0000-4000-8000-000000000094',gen_random_uuid(),700,'evt_first','cs_test_first','pi_first'),
 ('00000000-0000-4000-8000-000000000094',gen_random_uuid(),800,'evt_second','cs_test_second','pi_second');

set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000091';
do $$ begin
  perform public.dashboard_giving();
  raise exception 'Staff allowed';
exception when insufficient_privilege then null; end $$;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000094';
do $$ begin
  perform public.dashboard_giving();
  raise exception 'Donor allowed';
exception when insufficient_privilege then null; end $$;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000093';
do $$ declare totals record;
begin
  select * into strict totals from public.dashboard_giving();
  if (totals.donation_count,totals.donation_cents,totals.test_count,totals.test_cents)
    is distinct from (2,325,2,1500) then raise exception 'Incorrect totals'; end if;
  if exists(select id from public.stripe_test_payments) then raise exception 'Owner policy changed'; end if;
end $$;
rollback;
