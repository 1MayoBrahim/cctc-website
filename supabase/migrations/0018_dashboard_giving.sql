-- Aggregate each ledger independently. Test payments never contribute to giving.
create function public.dashboard_giving()
returns table (donation_count bigint, donation_cents bigint, test_count bigint, test_cents bigint)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin(auth.uid()) then raise insufficient_privilege; end if;
  return query
    select d.n, d.cents, t.n, t.cents
    from (
      select count(*) as n, coalesce(sum(amount_cents),0) as cents
      from public.donations where status='succeeded' and currency='CAD'
    ) d cross join (
      select count(*) as n, coalesce(sum(amount_cents),0) as cents
      from public.stripe_test_payments where currency='CAD'
    ) t;
end $$;
revoke all on function public.dashboard_giving() from public, anon, service_role;
grant execute on function public.dashboard_giving() to authenticated;
