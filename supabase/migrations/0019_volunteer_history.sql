-- Return only the caller's own review outcomes, with stable ordering for ties.
create function public.my_volunteer_history()
returns table (changed_at timestamptz, status text)
language sql stable security definer set search_path = '' as $$
  select a.at, a.diff ->> 'after'
  from public.volunteers v
  join public.audit_log a on a.entity_id = v.id and a.entity_type = 'volunteers'
  where v.profile_id = auth.uid()
    and a.action = 'status_change'
    and a.diff ->> 'after' in ('pending','approved','rejected')
  order by a.at desc, a.id desc
  limit 20;
$$;
revoke all on function public.my_volunteer_history() from public, anon, service_role;
grant execute on function public.my_volunteer_history() to authenticated;
