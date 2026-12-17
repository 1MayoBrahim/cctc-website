-- Use the same confirmation and consent boundary as membership.
revoke insert (profile_id,availability,skills) on public.volunteers from authenticated;

create function public.apply_to_volunteer(chosen_skills text[], chosen_period text, consent_given boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  applicant uuid := auth.uid();
  application_id uuid;
begin
  if not exists (select from auth.users where id = applicant and email_confirmed_at is not null
      and email ~ '[^[:space:]]') then
    raise insufficient_privilege;
  end if;
  if consent_given is not true or chosen_period is null
    or chosen_period not in ('weekday','evening','weekend','flexible')
    or chosen_skills is null or cardinality(chosen_skills) not between 1 and 4
    or array_ndims(chosen_skills) <> 1
    or not chosen_skills <@ array['welcome','tutoring','events','translation']
    or cardinality(chosen_skills) <> (select count(distinct skill) from unnest(chosen_skills) as s(skill))
  then raise invalid_parameter_value; end if;
  insert into public.volunteers(profile_id, skills, availability)
    values (applicant, chosen_skills, jsonb_build_object('period',chosen_period))
    on conflict (profile_id) do nothing returning id into application_id;
  if found then
    insert into public.audit_log(actor_id,action,entity_type,entity_id,diff)
      values (applicant,'volunteer_application','volunteers',application_id,
        jsonb_build_object('consent',true,'notice','volunteer-v1'));
  end if;
end $$;
revoke all on function public.apply_to_volunteer(text[],text,boolean) from public,anon;
grant execute on function public.apply_to_volunteer(text[],text,boolean) to authenticated;
