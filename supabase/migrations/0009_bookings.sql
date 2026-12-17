-- Accept only authenticated, consented submissions. Keep status and case details
-- under staff control. Submissions never include free-form medical or legal data.
revoke insert (profile_id,service_id,payload) on public.service_intakes from authenticated;
drop policy "intakes insert own" on public.service_intakes;
alter policy "services public read" on public.services
  using (status = 'published' and published_at <= now());

create function public.register_event(event_slug text, consent_given boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  applicant uuid := auth.uid();
  activity public.events%rowtype;
  registration uuid;
begin
  if not exists (select from auth.users where id = applicant and email_confirmed_at is not null
    and email ~ '[^[:space:]]') then raise insufficient_privilege; end if;
  if consent_given is not true then raise invalid_parameter_value; end if;
  -- Serialize bookings per event before checking seats under READ COMMITTED.
  select * into activity from public.events where slug = event_slug for update;
  if not found or activity.status <> 'published' or activity.published_at is null
    or activity.published_at > now() or activity.starts_at <= clock_timestamp()
    then raise no_data_found; end if;
  if exists (select from public.event_registrations where event_id = activity.id
    and profile_id = applicant and status = 'confirmed') then return; end if;
  if activity.capacity is not null and activity.capacity <=
    (select count(*) from public.event_registrations where event_id = activity.id and status = 'confirmed')
    then raise exception using errcode = 'P0001', message = 'Event full'; end if;
  insert into public.event_registrations(event_id,profile_id,status)
    values (activity.id,applicant,'confirmed') returning id into registration;
  insert into public.audit_log(actor_id,action,entity_type,entity_id,diff)
    values (applicant,'event_registration','event_registrations',registration,
      jsonb_build_object('consent',true,'notice','event-v1'));
end $$;

create function public.request_service(service_slug text, consent_given boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  applicant uuid := auth.uid();
  service uuid;
  intake uuid;
begin
  if not exists (select from auth.users where id = applicant and email_confirmed_at is not null
    and email ~ '[^[:space:]]') then raise insufficient_privilege; end if;
  if consent_given is not true then raise invalid_parameter_value; end if;
  select id into strict service from public.services where slug = service_slug
    and status = 'published' and published_at <= now() for share;
  perform pg_advisory_xact_lock(hashtextextended(applicant::text || service::text, 9));
  if exists (select from public.service_intakes where service_id = service and profile_id = applicant
    and status in ('new','triage','in_service')) then return; end if;
  insert into public.service_intakes(service_id,profile_id,payload)
    values (service,applicant,'{"contact":"email"}') returning id into intake;
  insert into public.audit_log(actor_id,action,entity_type,entity_id,diff)
    values (applicant,'service_request','service_intakes',intake,
      jsonb_build_object('consent',true,'notice','service-v1'));
end $$;
revoke all on function public.register_event(text,boolean),public.request_service(text,boolean)
  from public,anon;
grant execute on function public.register_event(text,boolean),public.request_service(text,boolean)
  to authenticated;
