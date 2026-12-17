begin;
insert into auth.users(id,email,email_confirmed_at) values
 ('00000000-0000-4000-8000-000000000041','test-donor@example.invalid',now());
set local role service_role;
do $$
declare donor uuid := '00000000-0000-4000-8000-000000000041';
begin
 insert into public.stripe_test_payments(profile_id,id,amount_cents,event_id,checkout_session_id,payment_intent_id)
 values(donor,donor,500,'evt_example','cs_test_example','pi_example');
 begin
  insert into public.stripe_test_payments(profile_id,id,amount_cents,event_id,checkout_session_id,payment_intent_id)
  values(donor,gen_random_uuid(),500,'evt_other','cs_test_other','pi_example');
  raise exception 'Duplicate payment allowed';
 exception when unique_violation then null; end;
 begin
  insert into public.stripe_test_payments(profile_id,id,amount_cents,event_id,checkout_session_id,payment_intent_id)
  values(donor,gen_random_uuid(),500,'evt_other','cs_live_example','pi_other');
  raise exception 'Live payment allowed';
 exception when check_violation then null; end;
end $$;
set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000041';
do $$ begin
 if (select count(id) from public.stripe_test_payments where amount_cents=500)<>1 then raise exception 'Missing test receipt'; end if;
 if has_column_privilege('public.stripe_test_payments','event_id','SELECT')
 or has_column_privilege('public.stripe_test_payments','id','INSERT')
 or has_column_privilege('anon','public.stripe_test_payments','id','SELECT')
 then raise exception 'Excessive privileges'; end if;
end $$;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000042';
do $$ begin
 if exists(select id from public.stripe_test_payments) then raise exception 'Cross-account receipt'; end if;
end $$;
rollback;
