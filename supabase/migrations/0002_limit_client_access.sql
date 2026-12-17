-- Narrow the baseline grants, including any implicit Supabase table grants.
-- Keep service_role access for trusted signup, subscription and booking flows.
revoke all on public.profiles, public.volunteers, public.service_intakes,
  public.newsletter_subscribers, public.event_registrations from public, anon, authenticated;

drop policy "profiles admin write" on public.profiles;
grant select, update (phone, full_name, locale, dob, address, city, province,
  postal, country, arrival_date_canada, languages, consent_marketing, consent_analytics)
  on public.profiles to authenticated;

create function public.change_profile_role(target_id uuid, new_role public.user_role)
returns void language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  previous_role public.user_role;
begin
  if not exists (select from public.profiles where id = actor and role = 'super_admin') then
    raise insufficient_privilege;
  end if;
  select role into strict previous_role from public.profiles where id = target_id for update;
  if previous_role = new_role then return; end if;
  update public.profiles set role = new_role where id = target_id;
  insert into public.audit_log (actor_id, action, entity_type, entity_id, diff)
    values (actor, 'role_change', 'profile', target_id,
      jsonb_build_object('before', previous_role, 'after', new_role));
end $$;
revoke all on function public.change_profile_role(uuid, public.user_role) from public, anon;
grant execute on function public.change_profile_role(uuid, public.user_role) to authenticated;

grant select, insert (profile_id, availability, skills), update (availability, skills)
  on public.volunteers to authenticated;
-- Separate staff operations from self-service so a volunteer cannot approve themselves.
create function public.review_volunteer(application_id uuid, decision text, checked_at timestamptz)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_staff(auth.uid()) then raise insufficient_privilege; end if;
  update public.volunteers set status = decision, background_check_at = checked_at
    where id = application_id and profile_id <> auth.uid();
  if not found then raise no_data_found; end if;
end $$;
revoke all on function public.review_volunteer(uuid, text, timestamptz) from public, anon;
grant execute on function public.review_volunteer(uuid, text, timestamptz) to authenticated;

grant select (id, profile_id, service_id, status, payload, submitted_at, updated_at),
  insert (profile_id, service_id, payload), update (status, case_notes, assigned_staff_id)
  on public.service_intakes to authenticated;
alter policy "intakes insert own" on public.service_intakes with check (
  profile_id = auth.uid() and exists (
    select from public.services s where s.id = service_id and s.status = 'published'
  )
);
alter policy "intakes read own" on public.service_intakes using (
  profile_id = auth.uid() or public.is_admin(auth.uid())
  or (assigned_staff_id = auth.uid() and public.is_staff(auth.uid()))
);
-- The check on the new row prevents assigned staff from changing the assignee.
alter policy "intakes staff update" on public.service_intakes using (
  public.is_admin(auth.uid()) or (assigned_staff_id = auth.uid() and public.is_staff(auth.uid()))
) with check (
  public.is_admin(auth.uid()) or (assigned_staff_id = auth.uid() and public.is_staff(auth.uid()))
);

create function public.intake_staff_details(intake_id uuid)
returns table (assigned_staff_id uuid, case_notes jsonb)
language sql stable security definer set search_path = '' as $$
  select i.assigned_staff_id, i.case_notes from public.service_intakes i
  where i.id = intake_id and (public.is_admin(auth.uid())
    or (i.assigned_staff_id = auth.uid() and public.is_staff(auth.uid())));
$$;
revoke all on function public.intake_staff_details(uuid) from public, anon;
grant execute on function public.intake_staff_details(uuid) to authenticated;

-- Only server-side handlers can enforce rate limits, double opt-in and capacity.
-- Leave direct inserts closed until those handlers exist.
drop policy "newsletter insert" on public.newsletter_subscribers;
drop policy "event_reg insert" on public.event_registrations;
grant select, update (unsubscribed_at) on public.newsletter_subscribers to authenticated;
grant select, update (status) on public.event_registrations to authenticated;
