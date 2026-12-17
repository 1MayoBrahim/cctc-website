-- Compute reminders at account load so changes and withdrawals apply immediately.
create function public.my_upcoming_reminders()
returns table(kind text,title_fr text,title_en text,starts_at timestamptz)
language sql stable security invoker set search_path='' as $$
  select 'event'::text,e.title_fr,e.title_en,e.starts_at
  from public.events e
  where e.status='published' and e.published_at<=now()
    and e.starts_at>now() and e.starts_at<=now()+interval '24 hours'
    and exists(select 1 from public.event_registrations r
      where r.event_id=e.id and r.profile_id=auth.uid() and r.status='confirmed')
  union all
  select 'shift'::text,s.title,null::text,s.starts_at
  from public.volunteer_shifts s
  where s.profile_id=auth.uid() and s.status='scheduled'
    and s.starts_at>now() and s.starts_at<=now()+interval '24 hours'
  order by 4,1,2;
$$;
revoke all on function public.my_upcoming_reminders() from public,anon,service_role;
grant execute on function public.my_upcoming_reminders() to authenticated;
