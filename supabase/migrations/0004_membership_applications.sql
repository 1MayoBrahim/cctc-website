-- One row per profile. Applications never replace an existing decision or
-- renew a membership. Only a separate reviewer may change the resulting row.
drop policy "members staff write" on public.members;
revoke all on public.members from public, anon, authenticated;
grant select, insert (profile_id, status, membership_year, paid_at, amount_cents, card_id),
  update (status, membership_year, paid_at, amount_cents, card_id)
  on public.members to authenticated;
create policy "members staff create for others" on public.members for insert to authenticated
  with check (public.is_staff(auth.uid()) and profile_id <> auth.uid());
create policy "members staff review others" on public.members for update to authenticated
  using (public.is_staff(auth.uid()) and profile_id <> auth.uid())
  with check (public.is_staff(auth.uid()) and profile_id <> auth.uid());

create function public.apply_for_membership(applicant_name text, consent_given boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  application_id uuid;
  applicant uuid := auth.uid();
  clean_name text := regexp_replace(applicant_name, '^[[:space:]]+|[[:space:]]+$', '', 'g');
begin
  if applicant is null or not exists (
    select from auth.users u where u.id = applicant and u.email_confirmed_at is not null
      and u.email ~ '[^[:space:]]'
  ) then
    raise insufficient_privilege using message = 'Confirmed email required';
  end if;
  if consent_given is not true then
    raise invalid_parameter_value using message = 'Membership consent required';
  end if;
  if clean_name is null or char_length(clean_name) not between 1 and 120
     or applicant_name ~ '[[:cntrl:]]' then
    raise invalid_parameter_value using message = 'Invalid applicant name';
  end if;
  insert into public.members (profile_id, status, membership_year)
    values (applicant, 'pending', extract(year from now() at time zone 'America/Toronto')::int)
    on conflict (profile_id) do nothing returning id into application_id;
  if found then
    insert into public.audit_log (actor_id, action, entity_type, entity_id, diff)
      values (applicant, 'membership_application', 'member', application_id,
        jsonb_build_object('consent', true, 'notice', 'membership-v1'));
    update public.profiles set full_name = clean_name where id = applicant;
  end if;
end $$;
revoke all on function public.apply_for_membership(text, boolean) from public, anon;
grant execute on function public.apply_for_membership(text, boolean) to authenticated;
